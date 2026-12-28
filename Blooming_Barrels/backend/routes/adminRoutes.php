<?php
require_once __DIR__ . '/../controllers/AdminController.php';
require_once __DIR__ . '/../controllers/RoleController.php';
require_once __DIR__ . '/adminShopRoutes.php';

// Everything under /admin. Nothing here runs unless the signed-in user is an admin.
function handleAdminRoute($parts, $method, $db) {
    $admin = requireAdmin();
    $action = $parts[0] ?? '';
    $id = positiveInt($parts[1] ?? null);
    $adminController = new AdminController($db);

    switch ($action) {
        case 'stats':
            $method === 'GET' ? $adminController->getStats() : methodNotAllowed();
            break;

        case 'activity':
            $method === 'GET' ? $adminController->getRecentActivity() : methodNotAllowed();
            break;

        case 'users':
            if ($method === 'GET') {
                $adminController->getUsers();
            } elseif ($method === 'POST') {
                $adminController->createUser();
            }
            methodNotAllowed();
            break;

        case 'user':
            if ($method === 'PUT') {
                $adminController->updateUser($id);
            } elseif ($method === 'DELETE') {
                $adminController->deleteUser($id, $admin['id']);
            }
            methodNotAllowed();
            break;

        case 'roles':
            handleRoleRoute(isset($parts[1]), $id, $parts[2] ?? '', $method, new RoleController($db));
            break;

        case 'permissions':
            $method === 'GET' ? (new RoleController($db))->getPermissions() : methodNotAllowed();
            break;

        default:
            handleAdminShopRoute($parts, $method, $db); // products, orders, layouts, comments, garden work and tools
    }
}

// GET and POST /admin/roles, GET, PUT and DELETE /admin/roles/{id}, PUT /admin/roles/{id}/permissions
function handleRoleRoute($has_id, $id, $part, $method, $roleController) {
    if (($has_id && $id === null) || !in_array($part, ['', 'permissions'], true)) {
        Response::error('We could not find that role.', 404);
    }
    if (!$has_id && $method === 'GET') {
        $roleController->getRoles();
    } elseif (!$has_id && $method === 'POST') {
        $roleController->createRole();
    } elseif ($has_id && $part === 'permissions' && $method === 'PUT') {
        $roleController->updateRolePermissions($id);
    } elseif ($has_id && $part === '' && $method === 'GET') {
        $roleController->getRoleDetails($id);
    } elseif ($has_id && $part === '' && $method === 'PUT') {
        $roleController->updateRole($id);
    } elseif ($has_id && $part === '' && $method === 'DELETE') {
        $roleController->deleteRole($id);
    }
    methodNotAllowed();
}
