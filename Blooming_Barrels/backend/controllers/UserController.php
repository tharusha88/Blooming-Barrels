<?php
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/helpers.php';
require_once __DIR__ . '/../utils/UserInput.php';

class UserController {
    private $userModel;

    public function __construct($db = null) {
        $this->userModel = new User($db);
    }

    // Get current user details
    public function getCurrentUser($user_id) {
        $user = $this->userModel->getById($user_id);
        if (!$user) {
            Response::error('We could not find your account.', 404);
        }
        Response::json(['success' => true, 'user' => formatUserData($user)]);
    }

    // Update user details. Only profile fields are read, so an email, role or password sent here is ignored.
    public function updateUser($user_id, $input) {
        $data = UserInput::read($input, UserInput::PROFILE);
        if (empty($data)) {
            Response::error('There is nothing to update.', 400);
        }
        $problem = UserInput::problem($data);
        if ($problem !== null) {
            Response::error($problem, 422);
        }
        $this->userModel->update($user_id, $data);
        $this->getCurrentUser($user_id);
    }

    // Change password
    public function changePassword($user_id, $input) {
        $old_password = is_string($input['old_password'] ?? null) ? $input['old_password'] : '';
        $new_password = is_string($input['new_password'] ?? null) ? $input['new_password'] : '';
        $problem = UserInput::problem(['password' => $new_password]);
        if ($problem !== null) {
            Response::error('Choose a new password with at least ' . PASSWORD_MIN_LENGTH . ' characters.', 422);
        }
        $result = $this->userModel->changePassword($user_id, $old_password, $new_password);
        if ($result !== true) {
            Response::error($result, 400);
        }
        Response::json(['success' => true]);
    }
}
