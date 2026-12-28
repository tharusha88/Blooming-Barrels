<?php
require_once __DIR__ . '/../config/Database.php';

class User {
    private $db;
    private $table = 'users';

    public function __construct($db = null) {
        $this->db = $db ?: (new Database())->getConnection();
    }

    public function getById($id) {
        return $this->findById($id);
    }

    // Accounts made by the older version of the site only have the `password` column filled in
    private function passwordHash($user) {
        return $user['password_hash'] !== '' ? $user['password_hash'] : $user['password'];
    }

    // Change password
    public function changePassword($id, $old_password, $new_password) {
        $user = $this->findById($id);
        if (!$user) {
            return 'We could not find your account.';
        }
        if (!password_verify($old_password, $this->passwordHash($user))) {
            return 'Your current password is not right.';
        }
        $this->setPassword($id, $new_password);
        return true;
    }

    public function setPassword($id, $new_password) {
        $stmt = $this->db->prepare("UPDATE " . $this->table . " SET password_hash = ? WHERE id = ?");
        return $stmt->execute([password_hash($new_password, PASSWORD_DEFAULT), $id]);
    }

    // Create new user. Returns the new id.
    public function create($data) {
        // `name` and `password` are older columns that MySQL still needs a value for
        $query = "INSERT INTO " . $this->table . " 
                 (first_name, last_name, name, email, password_hash, password, phone, address, date_of_birth, role_id) 
                 VALUES (?, ?, LEFT(?, 100), ?, ?, '', ?, ?, ?, ?)";
        $stmt = $this->db->prepare($query);
        $stmt->execute([
            $data['first_name'],
            $data['last_name'],
            trim($data['first_name'] . ' ' . $data['last_name']),
            $data['email'],
            password_hash($data['password'], PASSWORD_DEFAULT),
            $data['phone'] ?? null,
            $data['address'] ?? null,
            $data['date_of_birth'] ?? null,
            $data['role_id'] ?? DEFAULT_ROLE_ID
        ]);
        return (int)$this->db->lastInsertId();
    }

    // Find user by email
    public function findByEmail($email) {
        $query = "SELECT u.*, r.name as role_name 
                 FROM " . $this->table . " u 
                 LEFT JOIN roles r ON u.role_id = r.id 
                 WHERE u.email = ? AND u.is_active = 1";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$email]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Find user by ID
    public function findById($id) {
        $query = "SELECT u.*, r.name as role_name 
                 FROM " . $this->table . " u 
                 LEFT JOIN roles r ON u.role_id = r.id 
                 WHERE u.id = ? AND u.is_active = 1";
        $stmt = $this->db->prepare($query);
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Verify password
    public function verifyPassword($email, $password) {
        $user = $this->findByEmail($email);
        if ($user && password_verify($password, $this->passwordHash($user))) {
            return $user;
        }
        return false;
    }

    // Check if another account already uses this email
    public function emailExists($email, $except_id = 0) {
        $stmt = $this->db->prepare("SELECT id FROM " . $this->table . " WHERE email = ? AND id <> ?");
        $stmt->execute([$email, $except_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }

    // Update last login
    public function updateLastLogin($id) {
        $stmt = $this->db->prepare("UPDATE " . $this->table . " SET last_login = NOW() WHERE id = ?");
        return $stmt->execute([$id]);
    }

    // One page of active users, newest first, with the number of matches: ['users', 'total']
    public function getPage($page, $per_page, $search = '') {
        $where = "WHERE u.is_active = 1";
        $params = [];
        if ($search !== '') {
            $like = '%' . addcslashes($search, '%_\\') . '%';
            $where .= " AND (CONCAT(u.first_name, ' ', u.last_name) LIKE ? OR u.name LIKE ? OR u.email LIKE ?)";
            $params = [$like, $like, $like];
        }

        $stmt = $this->db->prepare("SELECT COUNT(*) FROM " . $this->table . " u $where");
        $stmt->execute($params);
        $total = (int)$stmt->fetchColumn();

        $stmt = $this->db->prepare("SELECT u.*, r.name as role_name
                 FROM " . $this->table . " u
                 LEFT JOIN roles r ON u.role_id = r.id
                 $where
                 ORDER BY u.created_at DESC, u.id DESC
                 LIMIT ? OFFSET ?");
        $position = 1;
        foreach ($params as $param) {
            $stmt->bindValue($position++, $param);
        }
        $stmt->bindValue($position++, $per_page, PDO::PARAM_INT);
        $stmt->bindValue($position, ($page - 1) * $per_page, PDO::PARAM_INT);
        $stmt->execute();

        return ['users' => $stmt->fetchAll(PDO::FETCH_ASSOC), 'total' => $total];
    }

    // Update user. The caller decides which fields may be changed: see UserInput::read().
    public function update($id, $data) {
        $fields = [];
        $values = [];
        $allowed_fields = ['first_name', 'last_name', 'email', 'phone', 'address', 'date_of_birth', 'role_id'];

        foreach ($allowed_fields as $field) {
            if (array_key_exists($field, $data)) {
                $fields[] = $field . " = ?";
                $values[] = $data[$field];
            }
        }
        if (empty($fields)) {
            return false;
        }
        // Keep the older columns in step. MySQL applies these after the new names are set.
        if (isset($data['first_name']) || isset($data['last_name'])) {
            $fields[] = "name = LEFT(TRIM(CONCAT(first_name, ' ', last_name)), 100)";
        }
        if (array_key_exists('date_of_birth', $data)) {
            $fields[] = "dob = date_of_birth";
        }

        $values[] = $id;
        $stmt = $this->db->prepare("UPDATE " . $this->table . " SET " . implode(', ', $fields) . " WHERE id = ?");
        return $stmt->execute($values);
    }

    // Delete user (soft delete by setting is_active to 0)
    public function delete($id) {
        $stmt = $this->db->prepare("UPDATE " . $this->table . " SET is_active = 0 WHERE id = ?");
        return $stmt->execute([$id]);
    }

    public function roleExists($role_id) {
        $stmt = $this->db->prepare("SELECT id FROM roles WHERE id = ?");
        $stmt->execute([$role_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }
}
