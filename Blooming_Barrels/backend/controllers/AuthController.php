<?php

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/helpers.php';
require_once __DIR__ . '/../utils/UserInput.php';
require_once __DIR__ . '/../utils/JWTUtil.php';

class AuthController {
    private $user;

    public function __construct($db = null) {
        $this->user = new User($db);
    }

    // User registration. Anyone can call this, so role_id is never read from the request.
    public function register() {
        $data = UserInput::read(getJsonInput(), array_merge(UserInput::PROFILE, ['email', 'password']));
        $problem = UserInput::problem($data, ['first_name', 'last_name', 'email', 'password']);
        if ($problem !== null) {
            Response::error($problem, 422);
        }
        if ($this->user->emailExists($data['email'])) {
            Response::error('An account with this email already exists.', 409);
        }

        $data['role_id'] = DEFAULT_ROLE_ID;
        $user = $this->user->findById($this->user->create($data));
        $this->signIn($user, 'Your account is ready.', 201);
    }

    // User login
    public function login() {
        $input = getJsonInput();
        $email = textInput($input, 'email');
        $password = is_string($input['password'] ?? null) ? $input['password'] : '';
        if ($email === '' || $password === '') {
            Response::error('Enter your email and password.', 422);
        }

        $user = $this->user->verifyPassword($email, $password);
        if (!$user) {
            Response::error('The email or password is not right.', 401);
        }
        $this->user->updateLastLogin($user['id']);
        $this->signIn($user, 'Login successful');
    }

    // Starts the session and sends the user with a token. Login and sign-up both end here.
    private function signIn($user, $message, $status_code = 200) {
        // A new session id stops anyone reusing one from before sign-in
        session_regenerate_id(true);
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_role'] = $user['role_name'];
        $_SESSION['user_name'] = trim($user['first_name'] . ' ' . $user['last_name']);

        Response::json([
            'success' => true,
            'message' => $message,
            'user' => formatUserData($user),
            'token' => JWTUtil::generateToken((int)$user['id'], $user['email'], $user['role_name'])
        ], $status_code);
    }

    // User logout
    public function logout() {
        $_SESSION = [];
        session_destroy();
        Response::json(['success' => true, 'message' => 'Logout successful']);
    }

    // Get current user
    public function getCurrentUser() {
        $signed_in = requireAuth();
        Response::json(['success' => true, 'user' => formatUserData($this->user->findById($signed_in['id']))]);
    }
}
