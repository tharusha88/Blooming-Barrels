<?php
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/helpers.php';
require_once __DIR__ . '/../utils/JWTUtil.php';

class AuthMiddleware {
    private static $user = false; // false until it has been looked up in this request

    // The signed-in user as ['id', 'email', 'role_id', 'role'], or null.
    // The session is used first, then a Bearer token. The role always comes from the
    // database, so a changed role or a closed account takes effect at once.
    public static function user() {
        if (self::$user === false) {
            $user_id = $_SESSION['user_id'] ?? self::userIdFromToken();
            self::$user = $user_id ? self::load((int)$user_id) : null;
        }
        return self::$user;
    }

    public static function verifyAuth() {
        return self::user() !== null;
    }

    // $roles are plain names such as 'admin'. See normaliseRole().
    public static function hasRole($roles) {
        $user = self::user();
        return $user !== null && in_array($user['role'], $roles, true);
    }

    private static function load($user_id) {
        $db = (new Database())->getConnection();
        $stmt = $db->prepare("
            SELECT u.id, u.email, u.role_id, r.name AS role_name
            FROM users u
            LEFT JOIN roles r ON u.role_id = r.id
            WHERE u.id = ? AND u.is_active = 1
        ");
        $stmt->execute([$user_id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return [
            'id' => (int)$row['id'],
            'email' => $row['email'],
            'role_id' => (int)$row['role_id'],
            'role' => normaliseRole($row['role_name'])
        ];
    }

    private static function userIdFromToken() {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if ($header === '' && function_exists('getallheaders')) {
            $headers = array_change_key_case(getallheaders(), CASE_LOWER);
            $header = $headers['authorization'] ?? '';
        }
        if (!preg_match('/^Bearer\s+(\S+)$/i', trim($header), $matches)) {
            return null;
        }
        $payload = JWTUtil::verifyToken($matches[1]);
        return $payload ? $payload['user_id'] : null;
    }
}
