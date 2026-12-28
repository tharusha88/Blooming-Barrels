<?php
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

// GET /api/design-templates
function handleDesignTemplateRoute($method, $db) {
    require_once __DIR__ . '/../controllers/DesignTemplateController.php';
    if ($method !== 'GET') {
        methodNotAllowed();
    }
    (new DesignTemplateController($db))->list();
}

// POST /api/design-ai/upload and GET /api/design-ai/suggest. Visitors can use both.
function handleDesignAIRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/DesignAIController.php';
    $allowed = ['upload' => 'POST', 'suggest' => 'GET'];
    $action = $parts[0] ?? '';
    if (!isset($allowed[$action])) {
        Response::error('We could not find that page.', 404);
    }
    if ($method !== $allowed[$action]) {
        methodNotAllowed();
    }
    $controller = new DesignAIController($db);
    if ($action === 'upload') {
        $user = AuthMiddleware::user();
        $controller->upload($user ? $user['id'] : null);
    }
    $controller->suggest();
}

// POST /api/booking
function handleBookingRoute($method, $db) {
    require_once __DIR__ . '/../api/Controllers/BookingController.php';
    if ($method !== 'POST') {
        methodNotAllowed();
    }
    $user = requireAuth('Please sign in to book a garden build.');
    (new BookingController($db))->create($user['id'], getJsonInput());
}
