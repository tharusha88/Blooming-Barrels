<?php
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/Response.php';

// CORS Headers
function setCorsHeaders() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $is_local = APP_DEBUG && preg_match('#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin);

    header('Vary: Origin');
    if ($is_local || in_array($origin, CORS_ALLOWED_ORIGINS, true)) {
        header("Access-Control-Allow-Origin: $origin");
        header('Access-Control-Allow-Credentials: true');
    }
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
    header('Access-Control-Max-Age: 86400'); // Cache preflight for 24 hours
}

// Handle preflight OPTIONS requests
function handlePreflightRequest() {
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit();
    }
}

// 'Garden Expert' becomes 'garden_expert'. 'administrator' and 'admin' are the same role.
function normaliseRole($name) {
    $role = strtolower(str_replace(' ', '_', trim((string)$name)));
    return $role === 'administrator' ? 'admin' : $role;
}

// Stops with 401 unless someone is signed in. Returns the user: id, email, role_id, role.
function requireAuth($message = 'Please sign in first.') {
    require_once __DIR__ . '/../middleware/AuthMiddleware.php';
    $user = AuthMiddleware::user();
    if ($user === null) {
        Response::error($message, 401);
    }
    return $user;
}

// Stops with 401 or 403 unless the signed-in user has one of these roles
function requireRole($roles, $message = 'Your account does not have access to this.') {
    $user = requireAuth();
    if (!in_array($user['role'], $roles, true)) {
        Response::error($message, 403);
    }
    return $user;
}

// Require admin role
function requireAdmin() {
    return requireRole(['admin'], 'Only an admin can do this.');
}

function methodNotAllowed() {
    Response::error('This address does not accept that kind of request.', 405);
}

// Get request method
function getRequestMethod() {
    return $_SERVER['REQUEST_METHOD'];
}

// Get request URI
function getRequestUri() {
    return parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';
}

// Get JSON input as an array. A missing or unreadable body gives an empty array.
function getJsonInput() {
    $input = json_decode(file_get_contents('php://input'), true);
    return is_array($input) ? $input : [];
}

// The value as a whole number of at least 1, or null
function positiveInt($value, $max = 2147483647) {
    $number = is_scalar($value) ? filter_var($value, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => $max]
    ]) : false;
    return $number === false ? null : $number;
}

// Trimmed text from a request field. Lists and missing values give an empty string.
function textInput($data, $key) {
    $value = $data[$key] ?? '';
    return is_scalar($value) ? trim((string)$value) : '';
}

// Site path for a stored image or file. Bare file names are looked for in $folder.
function assetUrl($path, $folder = '/images/') {
    $path = trim((string)$path);
    if ($path === '' || $path[0] === '/' || preg_match('#^https?://#i', $path)) {
        return pictureUrl($path);
    }
    return preg_match('#^(uploads|images)/#', $path) ? '/' . $path : $folder . $path;
}

// Pictures uploaded by an admin live on this server, not with the site's own files, so they need its full address
const SHOP_UPLOADS = '/uploads/shop/';
function serverAddress() {
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    return ($secure ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
}
function pictureUrl($path) {
    return strpos((string)$path, SHOP_UPLOADS) === 0 ? serverAddress() . $path : $path;
}

// The opposite: this server's own address is left out of the database, so moving the site does not break pictures
function storedPicture($address) {
    $own = serverAddress() . SHOP_UPLOADS;
    return strpos($address, $own) === 0 ? SHOP_UPLOADS . substr($address, strlen($own)) : $address;
}

// A picture address from a form, ready to store. Stops when it is not an address a picture can have.
function pictureInput($address) {
    $address = storedPicture($address);
    if ($address === '') {
        return null;
    }
    if (strlen($address) > 500 || !preg_match('#^(/(?!/)|https?://)[^\s"\'<>]+$#i', $address)) {
        Response::error('Choose a photo, or enter a full picture address that starts with https://.', 422);
    }
    return $address;
}

// SQL for a person's display name. Older accounts have only one of the name columns filled in.
function displayNameSql($alias) {
    return "COALESCE(NULLIF(TRIM(CONCAT(TRIM($alias.first_name), ' ', TRIM($alias.last_name))), ''), NULLIF($alias.name, ''), 'Blooming Barrels member')";
}

// Log error. Never pass passwords, cookies, tokens or whole request bodies as context.
function logError($message, $context = []) {
    $log_message = date('Y-m-d H:i:s') . " - " . $message;
    if (!empty($context)) {
        $log_message .= " - Context: " . json_encode($context);
    }
    error_log($log_message);
}

// The user as the frontend sees it. Passwords are left out on purpose.
function formatUserData($user) {
    return [
        'id' => (int)$user['id'],
        'first_name' => $user['first_name'],
        'last_name' => $user['last_name'],
        'email' => $user['email'],
        'role' => [
            'id' => (int)$user['role_id'],
            'name' => strtolower(str_replace(' ', '_', (string)$user['role_name']))
        ],
        'role_name' => $user['role_name'],
        'role_id' => (int)$user['role_id'],
        'phone' => $user['phone'],
        'address' => $user['address'],
        'date_of_birth' => $user['date_of_birth'] ?? $user['dob'],
        'is_active' => (int)$user['is_active'],
        'email_verified' => (int)$user['email_verified'],
        'created_at' => $user['created_at'],
        'last_login' => $user['last_login']
    ];
}

// Rate limiting (simple implementation)
function checkRateLimit($ip, $endpoint, $limit = 100, $window = 3600) {
    // This is a basic implementation - in production you'd use Redis or a proper rate limiting service
    $cache_file = __DIR__ . '/../logs/rate_limit_' . md5($ip . $endpoint) . '.txt';
    
    $current_time = time();
    $requests = [];
    
    if (file_exists($cache_file)) {
        $data = file_get_contents($cache_file);
        $requests = json_decode($data, true) ?: [];
    }
    
    // Remove old requests outside the window
    $requests = array_values(array_filter($requests, function($timestamp) use ($current_time, $window) {
        return ($current_time - $timestamp) < $window;
    }));
    
    // Check if limit exceeded
    if (count($requests) >= $limit) {
        return false;
    }
    
    // Add current request
    $requests[] = $current_time;
    
    // Save updated requests
    file_put_contents($cache_file, json_encode($requests), LOCK_EX);
    
    return true;
}

// Check an uploaded image. Returns ['error' => sentence], or ['extension' => ...] taken
// from the file's real content and never from the name the browser sent.
function validateImageUpload($file) {
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp'
    ];
    $too_large = 'That photo is too large. Choose one under 5 MB.';
    $error = is_array($file) ? ($file['error'] ?? UPLOAD_ERR_NO_FILE) : UPLOAD_ERR_NO_FILE;

    if ($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE) {
        return ['error' => $too_large];
    }
    if ($error === UPLOAD_ERR_NO_FILE) {
        return ['error' => 'Choose a photo to upload.'];
    }
    if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        return ['error' => 'The photo did not finish uploading. Try again.'];
    }
    if (filesize($file['tmp_name']) > UPLOAD_MAX_SIZE) {
        return ['error' => $too_large];
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime_type = $finfo->file($file['tmp_name']);
    if (!isset($extensions[$mime_type])) {
        return ['error' => 'That file is not a photo we can read. Use a JPG, PNG, GIF or WebP.'];
    }

    return ['extension' => $extensions[$mime_type]];
}
