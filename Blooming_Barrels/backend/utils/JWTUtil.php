<?php
require_once __DIR__ . '/../config/constants.php';

class JWTUtil {
    // From the JWT_SECRET environment variable, or a random secret made once and kept on disk
    private static function secret() {
        $secret = (string)getenv('JWT_SECRET');
        if ($secret === '') {
            if (!is_file(JWT_SECRET_FILE)) {
                file_put_contents(JWT_SECRET_FILE, bin2hex(random_bytes(32)), LOCK_EX);
            }
            $secret = trim((string)file_get_contents(JWT_SECRET_FILE));
        }
        if (strlen($secret) < 32) {
            throw new Exception('JWT secret is missing or too short');
        }
        return $secret;
    }

    private static function sign($text) {
        return base64_encode(hash_hmac('sha256', $text, self::secret(), true));
    }

    public static function generateToken($user_id, $email, $role) {
        $header = base64_encode(json_encode([
            'typ' => 'JWT',
            'alg' => 'HS256'
        ]));

        $payload = base64_encode(json_encode([
            'user_id' => $user_id,
            'email' => $email,
            'role' => $role,
            'iat' => time(),
            'exp' => time() + JWT_EXPIRY
        ]));

        return "$header.$payload." . self::sign("$header.$payload");
    }

    // The token's contents, or false when it is damaged, forged or out of date
    public static function verifyToken($token) {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return false;
        }

        list($header, $payload, $signature) = $parts;
        if (!hash_equals(self::sign("$header.$payload"), $signature)) {
            return false;
        }

        $data = json_decode((string)base64_decode($payload), true);
        if (!is_array($data) || !isset($data['user_id'], $data['exp']) || $data['exp'] < time()) {
            return false;
        }
        return $data;
    }
}
