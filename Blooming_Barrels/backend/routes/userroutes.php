<?php
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/UserController.php';

// /auth/register, /auth/login, /auth/logout, /auth/me
function handleAuthRoute($action, $method, $db) {
    $allowed = ['register' => 'POST', 'login' => 'POST', 'logout' => 'POST', 'me' => 'GET'];
    if (!isset($allowed[$action])) {
        Response::error('We could not find that page.', 404);
    }
    if ($method !== $allowed[$action]) {
        methodNotAllowed();
    }

    $authController = new AuthController($db);
    switch ($action) {
        case 'register':
            $authController->register();
            break;
        case 'login':
            $authController->login();
            break;
        case 'logout':
            $authController->logout();
            break;
        case 'me':
            $authController->getCurrentUser();
            break;
    }
}

// GET and PUT /api/user, PUT /api/user/profile (the same as PUT /api/user), PUT /api/user/password
function handleUserRoute($parts, $method, $db) {
    $action = $parts[0] ?? '';
    if (!in_array($action, ['', 'profile', 'password'], true)) {
        Response::error('We could not find that page.', 404);
    }

    $user = requireAuth();
    $userController = new UserController($db);
    if ($method === 'GET' && $action !== 'password') {
        $userController->getCurrentUser($user['id']);
    } elseif ($method === 'PUT' && $action === 'password') {
        $userController->changePassword($user['id'], getJsonInput());
    } elseif ($method === 'PUT') {
        $userController->updateUser($user['id'], getJsonInput());
    } else {
        methodNotAllowed();
    }
}
