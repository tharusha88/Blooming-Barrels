<?php

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../utils/helpers.php';

// Routes check that the caller is an admin before any of this runs: see routes/adminRoutes.php
class RoleController {
    // The site looks these roles up by name, so they cannot be renamed or deleted
    const BUILT_IN = ['admin', 'registered_customer', 'garden_expert', 'gardening_team_member', 'gardening_team_manager'];
    private $db;

    public function __construct($db = null) {
        $this->db = $db ?: (new Database())->getConnection();
    }

    // Get all roles with the ids of their permissions
    public function getRoles() {
        $stmt = $this->db->prepare("
            SELECT 
                r.id,
                r.name,
                r.description,
                r.created_at,
                COUNT(DISTINCT rp.permission_id) as permission_count,
                COUNT(DISTINCT u.id) as user_count
            FROM roles r
            LEFT JOIN role_permissions rp ON r.id = rp.role_id
            LEFT JOIN users u ON r.id = u.role_id AND u.is_active = 1
            GROUP BY r.id, r.name, r.description, r.created_at
            ORDER BY r.id
        ");
        $stmt->execute();
        $roles = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $stmt = $this->db->prepare("SELECT role_id, permission_id FROM role_permissions ORDER BY permission_id");
        $stmt->execute();
        $permissions = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $permissions[$row['role_id']][] = (int)$row['permission_id'];
        }
        foreach ($roles as &$role) {
            $role['permissions'] = $permissions[$role['id']] ?? [];
        }
        unset($role);

        Response::json(['success' => true, 'data' => $roles]);
    }

    // Get role details with permissions
    public function getRoleDetails($roleId) {
        $role = $this->findRole($roleId);
        $stmt = $this->db->prepare("
            SELECT p.* 
            FROM permissions p 
            INNER JOIN role_permissions rp ON p.id = rp.permission_id 
            WHERE rp.role_id = ?
            ORDER BY p.category, p.name
        ");
        $stmt->execute([$roleId]);

        Response::json([
            'success' => true,
            'data' => [
                'role' => $role,
                'permissions' => $stmt->fetchAll(PDO::FETCH_ASSOC)
            ]
        ]);
    }

    // Get all available permissions
    public function getPermissions() {
        $stmt = $this->db->prepare("SELECT * FROM permissions ORDER BY category, name");
        $stmt->execute();
        $permissions = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Group permissions by category
        $groupedPermissions = [];
        foreach ($permissions as $permission) {
            $groupedPermissions[$permission['category'] ?: 'other'][] = $permission;
        }

        Response::json([
            'success' => true,
            'data' => [
                'permissions' => $permissions,
                'grouped' => $groupedPermissions
            ]
        ]);
    }

    // Update role permissions
    public function updateRolePermissions($roleId) {
        $this->findRole($roleId);
        $input = getJsonInput();
        if (!isset($input['permissions'])) {
            Response::error('Send the list of permissions for this role.', 422);
        }
        $permissions = $this->readPermissions($input);
        $this->inTransaction(function () use ($roleId, $permissions) {
            $this->savePermissions($roleId, $permissions);
        });
        Response::json(['success' => true, 'message' => 'Role permissions updated successfully']);
    }

    // Create new role
    public function createRole() {
        $input = getJsonInput();
        $name = $this->readName($input, 0);
        $permissions = $this->readPermissions($input);
        $roleId = $this->inTransaction(function () use ($name, $input, $permissions) {
            $stmt = $this->db->prepare("INSERT INTO roles (name, description) VALUES (?, ?)");
            $stmt->execute([$name, textInput($input, 'description')]);
            $roleId = (int)$this->db->lastInsertId();
            $this->savePermissions($roleId, $permissions);
            return $roleId;
        });

        Response::json([
            'success' => true,
            'message' => 'Role created successfully',
            'data' => ['id' => $roleId]
        ], 201);
    }

    // Update role. Takes any of name, description and permissions.
    public function updateRole($roleId) {
        $role = $this->findRole($roleId);
        $input = getJsonInput();
        $name = array_key_exists('name', $input) ? $this->readName($input, $roleId) : $role['name'];
        $description = array_key_exists('description', $input) ? textInput($input, 'description') : $role['description'];
        $permissions = isset($input['permissions']) ? $this->readPermissions($input) : null;
        if ($name !== $role['name'] && $this->isBuiltIn($role)) {
            Response::error('The site looks this role up by name, so it cannot be renamed.', 409);
        }

        $this->inTransaction(function () use ($roleId, $name, $description, $permissions) {
            $stmt = $this->db->prepare("UPDATE roles SET name = ?, description = ? WHERE id = ?");
            $stmt->execute([$name, $description, $roleId]);
            if ($permissions !== null) {
                $this->savePermissions($roleId, $permissions);
            }
        });
        Response::json(['success' => true, 'message' => 'Role updated successfully']);
    }

    // Delete role
    public function deleteRole($roleId) {
        $role = $this->findRole($roleId);
        if ($this->isBuiltIn($role)) {
            Response::error('The site needs this role, so it cannot be deleted.', 409);
        }
        // Closed accounts count too, because their rows still point to the role
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM users WHERE role_id = ?");
        $stmt->execute([$roleId]);
        if ((int)$stmt->fetchColumn() > 0) {
            Response::error('Some accounts still have this role. Give them another role first.', 409);
        }

        // This also deletes the role's rows in role_permissions
        $stmt = $this->db->prepare("DELETE FROM roles WHERE id = ?");
        $stmt->execute([$roleId]);
        Response::json(['success' => true, 'message' => 'Role deleted successfully']);
    }

    private function findRole($roleId) {
        $stmt = $this->db->prepare("SELECT * FROM roles WHERE id = ?");
        $stmt->execute([$roleId]);
        $role = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$role) {
            Response::error('We could not find that role.', 404);
        }
        return $role;
    }

    private function isBuiltIn($role) {
        return in_array(normaliseRole($role['name']), self::BUILT_IN, true);
    }

    private function readName($input, $roleId) {
        $name = textInput($input, 'name');
        if ($name === '' || strlen($name) > 50) {
            Response::error('Give the role a name of up to 50 characters.', 422);
        }
        $stmt = $this->db->prepare("SELECT id FROM roles WHERE name = ? AND id <> ?");
        $stmt->execute([$name, $roleId]);
        if ($stmt->fetch()) {
            Response::error('Another role already has this name.', 409);
        }
        return $name;
    }

    // The permission ids that were sent, without repeats. Stops if one of them does not exist.
    private function readPermissions($input) {
        $sent = $input['permissions'] ?? [];
        if (!is_array($sent)) {
            Response::error('Permissions must be a list.', 422);
        }
        $ids = array_values(array_unique(array_map('positiveInt', $sent), SORT_REGULAR));
        $stmt = $this->db->prepare("SELECT id FROM permissions WHERE id = ?");
        foreach ($ids as $id) {
            $stmt->execute([$id]);
            if ($stmt->fetchColumn() === false) {
                Response::error('Choose permissions from the list.', 422);
            }
        }
        return $ids;
    }

    // Admins may do everything, so their roles always hold every permission whatever was sent
    private function savePermissions($roleId, $permissions) {
        if (normaliseRole($this->findRole($roleId)['name']) === 'admin') {
            $permissions = $this->db->query("SELECT id FROM permissions")->fetchAll(PDO::FETCH_COLUMN);
        }
        $this->db->prepare("DELETE FROM role_permissions WHERE role_id = ?")->execute([$roleId]);
        $stmt = $this->db->prepare("INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)");
        foreach ($permissions as $permissionId) {
            $stmt->execute([$roleId, $permissionId]);
        }
    }

    private function inTransaction($work) {
        $this->db->beginTransaction();
        try {
            $result = $work();
            $this->db->commit();
            return $result;
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
