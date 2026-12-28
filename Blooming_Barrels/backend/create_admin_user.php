<?php
// Makes an admin account. Run it from the command line:
// php create_admin_user.php you@example.com "a long password"
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/models/User.php';
require_once __DIR__ . '/utils/UserInput.php';

$data = ['first_name' => 'Admin', 'last_name' => 'User', 'email' => $argv[1] ?? '', 'password' => $argv[2] ?? ''];
$problem = UserInput::problem($data, ['email', 'password']);
if ($problem !== null) {
    echo "$problem\nUsage: php create_admin_user.php you@example.com \"a long password\"\n";
    exit(1);
}

try {
    $db = (new Database())->getConnection();
    $user = new User($db);
    if ($user->emailExists($data['email'])) {
        echo "An account with this email already exists.\n";
        exit(1);
    }

    $role_id = $db->query("SELECT id FROM roles WHERE name IN ('admin', 'administrator') ORDER BY name LIMIT 1")->fetchColumn();
    if ($role_id === false) {
        $db->exec("INSERT INTO roles (name, description) VALUES ('admin', 'Administrator role')");
        $role_id = $db->lastInsertId();
    }
    $data['role_id'] = (int)$role_id;
    $user->create($data);
    echo "Admin account made for {$data['email']}.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
