<?php
require_once __DIR__ . '/../controllers/AdminProductController.php';
require_once __DIR__ . '/../controllers/AdminOrderController.php';
require_once __DIR__ . '/../controllers/AdminLayoutController.php';
require_once __DIR__ . '/../controllers/AdminCommentController.php';
require_once __DIR__ . '/../controllers/AdminGardenController.php';
require_once __DIR__ . '/../controllers/AdminToolsController.php';

// The parts of /admin that run the shop itself. handleAdminRoute() has already checked for an admin.
// Each address is "METHOD name", with "/id" added when one thing is meant.
function handleAdminShopRoute($parts, $method, $db) {
    $has_id = isset($parts[1]);
    $id = positiveInt($parts[1] ?? null);
    $route = "$method " . ($parts[0] ?? '') . ($has_id ? '/id' : '');

    switch ($route) {
        case 'GET products': (new AdminProductController($db))->list(); break;
        case 'POST products': (new AdminProductController($db))->create(getJsonInput()); break;
        case 'PUT products/id': (new AdminProductController($db))->update($id, getJsonInput()); break;
        case 'DELETE products/id': (new AdminProductController($db))->delete($id); break;
        case 'GET categories': (new AdminProductController($db))->listCategories(); break;

        case 'GET orders': (new AdminOrderController($db))->list(); break;
        case 'PUT orders/id': (new AdminOrderController($db))->setStatus($id, getJsonInput()); break;
        case 'GET sales': (new AdminOrderController($db))->sales(); break;

        case 'POST layouts': (new AdminLayoutController($db))->create(getJsonInput()); break;
        case 'PUT layouts/id': (new AdminLayoutController($db))->update($id, getJsonInput()); break;
        case 'DELETE layouts/id': (new AdminLayoutController($db))->delete($id); break;

        case 'GET comments': (new AdminCommentController($db))->list(); break;
        case 'PUT comments/id': (new AdminCommentController($db))->setStatus($id, getJsonInput()); break;
        case 'DELETE comments/id': (new AdminCommentController($db))->delete($id); break;

        case 'PUT requests/id': (new AdminGardenController($db))->updateRequest($id, getJsonInput()); break;
        case 'PUT tasks/id': (new AdminGardenController($db))->updateTask($id, getJsonInput()); break;

        case 'POST upload': (new AdminToolsController($db))->upload(); break;
        case 'GET backup': (new AdminToolsController($db))->backup(); break;

        default:
            $known = ['products', 'categories', 'orders', 'sales', 'layouts', 'comments', 'requests', 'tasks', 'upload', 'backup'];
            in_array($parts[0] ?? '', $known, true) ? methodNotAllowed() : Response::error('We could not find that page.', 404);
    }
}
