<?php

class AuthMiddleware {
    public static function verifyAuth() {
        error_log("AUTH DEBUG: Checking authentication");
        error_log("AUTH SESSION: " . print_r($_SESSION, true));
        error_log("AUTH HEADERS: " . print_r(getallheaders(), true));

        // Check session first
        if (isset($_SESSION['user_id'])) {
            error_log("AUTH DEBUG: User authenticated via session: " . $_SESSION['user_id']);
            return true;
        }

        // Check Authorization header
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? '';

        if (empty($authHeader)) {
            error_log("AUTH DEBUG: No Authorization header found");
            return false;
        }

        if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            error_log("AUTH DEBUG: Invalid Authorization header format");
            return false;
        }

        $token = $matches[1];
        error_log("AUTH DEBUG: Found token: " . $token);

        // Verify token
        require_once __DIR__ . '/../utils/JWTUtil.php';
        try {
            $payload = JWTUtil::verifyToken($token);
            if ($payload) {
                // Set session data from token
                $_SESSION['user_id'] = $payload['user_id'];
                $_SESSION['user_email'] = $payload['email'];
                $_SESSION['user_role'] = $payload['role'];
                error_log("AUTH DEBUG: Token verified, session created for user: " . $payload['user_id']);
                return true;
            }
        } catch (Exception $e) {
            error_log("AUTH ERROR: Token verification failed: " . $e->getMessage());
        }

        error_log("AUTH DEBUG: Authentication failed");
        return false;
    }
}
