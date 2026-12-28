<?php

// Uploaded images are sent by PHP's built-in server itself when this file is its router:
// php -S localhost:8000 -t public public/index.php
if (PHP_SAPI === 'cli-server') {
    $path = str_replace("\0", '', rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)));
    $file = realpath(__DIR__ . $path);
    $uploads = realpath(__DIR__ . '/uploads');
    if ($file && $uploads && strpos($file, $uploads . DIRECTORY_SEPARATOR) === 0
        && is_file($file) && preg_match('/\.(jpe?g|png|gif|webp|pdf)$/i', $file)) {
        return false;
    }
}

// Set up error handling
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../logs/php-error.log');

// Include configuration, utilities and routes
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/helpers.php';
require_once __DIR__ . '/../routes/userroutes.php';
require_once __DIR__ . '/../routes/shopRoutes.php';
require_once __DIR__ . '/../routes/articleRoutes.php';
require_once __DIR__ . '/../routes/categoryRoutes.php';
require_once __DIR__ . '/../routes/designRoutes.php';
require_once __DIR__ . '/../routes/teamroutes.php';
require_once __DIR__ . '/../routes/adminRoutes.php';

// Handle CORS and preflight requests
setCorsHeaders();
handlePreflightRequest();

$method = getRequestMethod();
$uri = getRequestUri();

try {
    // Rate limiting: 1000 requests per hour per IP per endpoint
    if (!checkRateLimit($_SERVER['REMOTE_ADDR'] ?? 'unknown', $uri, 1000, 3600)) {
        Response::error('Too many requests. Wait a few minutes and try again.', 429);
    }

    // Session cookie for a frontend on another port of the same machine (still HTTP for localhost)
    ini_set('session.gc_maxlifetime', SESSION_LIFETIME);
    session_set_cookie_params([
        'samesite' => 'Lax',
        'secure' => false,
        'httponly' => true,
        'path' => '/',
    ]);
    session_start();

    // Remove base path if needed (adjust this based on your setup)
    $base_path = '/backend/public';
    if (strpos($uri, $base_path) === 0) {
        $uri = substr($uri, strlen($base_path));
    }

    $uri_parts = explode('/', trim($uri, '/'));
    $parts = array_slice($uri_parts, 1);

    if ($uri_parts[0] === '') {
        Response::json(['message' => 'Blooming Barrels API', 'version' => APP_VERSION]);
    }

    $db = (new Database())->getConnection();
    switch ($uri_parts[0]) {
        case 'api':
            handleApiRoute($parts[0] ?? '', array_slice($parts, 1), $method, $db);
            break;
        case 'auth':
            handleAuthRoute($parts[0] ?? '', $method, $db);
            break;
        case 'admin':
            handleAdminRoute($parts, $method, $db);
            break;
        default:
            Response::error('We could not find that page.', 404);
    }
} catch (Throwable $e) {
    // Only the message and place are logged. A stack trace can contain passwords.
    logError('Router error: ' . $e->getMessage(), [
        'uri' => $uri,
        'method' => $method,
        'at' => basename($e->getFile()) . ':' . $e->getLine()
    ]);
    Response::error('Something went wrong on the server. Try again.', 500);
}

// Everything under /api. Each handler lives in the routes folder and always sends one JSON reply.
function handleApiRoute($endpoint, $parts, $method, $db) {
    switch ($endpoint) {
        case 'products':
            handleProductRoute($parts, $method, $db);
            break;
        case 'cart':
            handleCartRoute($parts, $method, $db);
            break;
        case 'wishlist':
            handleWishlistRoute($parts, $method, $db);
            break;
        case 'checkout':
            handleCheckoutRoute($method, $db);
            break;
        case 'users':
            handleUserOrdersRoute($parts, $method, $db);
            break;
        case 'user':
            handleUserRoute($parts, $method, $db);
            break;
        case 'articles':
            handleArticleRoute($parts, $method, $db);
            break;
        case 'article':
            handleArticleCommentsRoute($parts, $method, $db);
            break;
        case 'comments':
            handleOldCommentRoute($parts, $method, $db);
            break;
        case 'article_categories':
            handleCategoryRoute($method, $db);
            break;
        case 'design-templates':
            handleDesignTemplateRoute($method, $db);
            break;
        case 'design-ai':
            handleDesignAIRoute($parts, $method, $db);
            break;
        case 'booking':
            handleBookingRoute($method, $db);
            break;
        case 'team-members':
        case 'service-requests':
        case 'tasks':
        case 'assign-task':
        case 'payroll-report':
            handleTeamRoute($endpoint, $parts, $method, $db);
            break;
        default:
            Response::error('We could not find that page.', 404);
    }
}
