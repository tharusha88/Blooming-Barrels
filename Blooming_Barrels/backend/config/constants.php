<?php

// Database Configuration
define('DB_HOST', 'localhost');
define('DB_NAME', 'blooming_barrels');
define('DB_USER', 'root');
define('DB_PASS', '');

// Application Configuration
define('APP_NAME', 'Blooming Barrels');
define('APP_VERSION', '1.0.0');
define('APP_DEBUG', true); // while true, pages on any localhost port may call the API

// Sign-in tokens. The signing secret is the JWT_SECRET environment variable when it is set.
// Otherwise a random one is made on first use and kept in JWT_SECRET_FILE. Never share that file.
define('JWT_SECRET_FILE', __DIR__ . '/.jwt_secret');
define('JWT_EXPIRY', 86400); // 24 hours

// CORS Configuration
define('CORS_ALLOWED_ORIGINS', [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174'
]);

// Session Configuration
define('SESSION_LIFETIME', 7200); // 2 hours

// File Upload Configuration
define('UPLOAD_MAX_SIZE', 5 * 1024 * 1024); // 5MB

// Security
define('PASSWORD_MIN_LENGTH', 6);
define('DEFAULT_ROLE_ID', 2); // Customer role ID
