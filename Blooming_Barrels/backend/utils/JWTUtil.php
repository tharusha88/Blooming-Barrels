<?php

class JWTUtil {
    private static $secret_key = 'your-secret-key-here'; // In production, this should be in a secure config file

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
            'exp' => time() + (60 * 60 * 24) // 24 hours expiry
        ]));

        $signature = hash_hmac('sha256', "$header.$payload", self::$secret_key, true);
        $signature = base64_encode($signature);

        return "$header.$payload.$signature";
    }

    public static function verifyToken($token) {
        try {
            $parts = explode('.', $token);
            if (count($parts) !== 3) {
                error_log('JWT ERROR: Invalid token format');
                return false;
            }

            list($header, $payload, $signature) = $parts;

            $valid_signature = hash_hmac('sha256', "$header.$payload", self::$secret_key, true);
            $valid_signature = base64_encode($valid_signature);

            if ($signature !== $valid_signature) {
                error_log('JWT ERROR: Invalid signature');
                return false;
            }

            $payload = json_decode(base64_decode($payload), true);
            
            if (!$payload) {
                error_log('JWT ERROR: Failed to decode payload');
                return false;
            }
            
            // Check if token has expired
            if (isset($payload['exp']) && $payload['exp'] < time()) {
                error_log('JWT ERROR: Token expired');
                return false;
            }

            error_log('JWT SUCCESS: Token verified for user ' . ($payload['user_id'] ?? 'unknown'));
            return $payload;
        } catch (Exception $e) {
            error_log('JWT ERROR: Exception during verification: ' . $e->getMessage());
            return false;
        }
    }
}
