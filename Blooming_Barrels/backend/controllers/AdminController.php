<?php

require_once __DIR__ . '/../models/AdminStats.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/helpers.php';
require_once __DIR__ . '/../utils/UserInput.php';

// Routes check that the caller is an admin before any of this runs: see routes/adminRoutes.php
class AdminController {
    const USER_FIELDS = ['first_name', 'last_name', 'email', 'password', 'phone', 'address', 'date_of_birth', 'role_id'];
    private $stats;
    private $user;

    public function __construct($db) {
        $this->stats = new AdminStats($db);
        $this->user = new User($db);
    }

    // GET /admin/stats
    public function getStats() {
        Response::json(['success' => true, 'data' => $this->stats->getTotals()]);
    }

    // GET /admin/activity
    public function getRecentActivity() {
        Response::json(['success' => true, 'data' => $this->stats->getRecentActivity()]);
    }

    // GET /admin/users?page=1&limit=10&search=. Closed accounts are left out.
    public function getUsers() {
        $page = positiveInt($_GET['page'] ?? 1, 100000) ?? 1;
        $per_page = min(positiveInt($_GET['limit'] ?? 10) ?? 10, 100);
        $result = $this->user->getPage($page, $per_page, textInput($_GET, 'search'));

        Response::json([
            'success' => true,
            'data' => [
                'users' => array_map('formatUserData', $result['users']),
                'pagination' => [
                    'page' => $page,
                    'perPage' => $per_page,
                    'total' => $result['total'],
                    'totalPages' => (int)ceil($result['total'] / $per_page)
                ]
            ]
        ]);
    }

    // POST /admin/users
    public function createUser() {
        $data = $this->readUser(0, ['first_name', 'last_name', 'email', 'password']);
        $id = $this->user->create($data);
        Response::json([
            'success' => true,
            'message' => 'User created successfully',
            'data' => formatUserData($this->user->findById($id))
        ], 201);
    }

    // PUT /admin/user/{id}. Fields that are not sent stay as they are.
    public function updateUser($userId) {
        $this->findUser($userId);
        $data = $this->readUser($userId);
        if (empty($data)) {
            Response::error('There is nothing to update.', 400);
        }
        $this->user->update($userId, $data);
        if (isset($data['password'])) {
            $this->user->setPassword($userId, $data['password']);
        }
        Response::json([
            'success' => true,
            'message' => 'User updated successfully',
            'data' => formatUserData($this->user->findById($userId))
        ]);
    }

    // DELETE /admin/user/{id}. Closes the account: the row stays because orders and articles point to it.
    public function deleteUser($userId, $admin_id) {
        if ($userId === $admin_id) {
            Response::error('You cannot delete your own account.', 403);
        }
        $this->findUser($userId);
        $this->user->delete($userId);
        Response::json(['success' => true, 'message' => 'User deleted successfully']);
    }

    private function findUser($userId) {
        if ($userId === null || !$this->user->findById($userId)) {
            Response::error('We could not find that user.', 404);
        }
    }

    // Reads the form in either style (first_name or firstName) and stops on the first problem
    private function readUser($userId, $required = []) {
        $data = UserInput::read(getJsonInput(), self::USER_FIELDS);
        $problem = UserInput::problem($data, $required);
        if ($problem !== null) {
            Response::error($problem, 422);
        }
        if (isset($data['email']) && $this->user->emailExists($data['email'], $userId)) {
            Response::error('Another account already uses this email.', 409);
        }
        if (isset($data['role_id'])) {
            $data['role_id'] = positiveInt($data['role_id']);
            if ($data['role_id'] === null || !$this->user->roleExists($data['role_id'])) {
                Response::error('Choose a role from the list.', 422);
            }
        }
        return $data;
    }
}
