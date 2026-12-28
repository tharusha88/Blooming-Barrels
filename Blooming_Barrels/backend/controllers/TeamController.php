<?php
require_once __DIR__ . '/../models/Task.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/UserInput.php';

class TeamController {
    // Finds team members by role name, written with or without capitals and spaces
    const IS_MEMBER = "LOWER(REPLACE(r.name, ' ', '_')) = 'gardening_team_member'";
    private $db;
    public function __construct($db) { $this->db = $db; }

    // A member with no row in team_member_availability has had no work yet, so they are free
    public function listMembers() {
        $stmt = $this->db->prepare("
            SELECT u.id, u.first_name, u.last_name, u.email, u.phone,
                   COALESCE(a.is_available, 1) AS is_available, a.current_task_id
            FROM users u
            JOIN roles r ON u.role_id = r.id
            LEFT JOIN team_member_availability a ON u.id = a.user_id
            WHERE u.is_active = 1 AND " . self::IS_MEMBER . "
            ORDER BY u.first_name, u.last_name
        ");
        $stmt->execute();
        $members = array_map(function ($member) {
            $member['is_available'] = (int)$member['is_available'];
            return $member;
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
        Response::json(['success' => true, 'data' => $members]);
    }

    // Assign a service request to a team member
    public function assignTask($data, $manager_id) {
        $service_request_id = positiveInt($data['service_request_id'] ?? null);
        $team_member_id = positiveInt($data['team_member_id'] ?? null);
        if ($service_request_id === null || $team_member_id === null || !$this->isMember($team_member_id)) {
            Response::error('Choose a service request and a member of the gardening team.', 422);
        }
        // What the job pays, for the payroll report. Optional.
        $payment = $data['payment_amount'] ?? 0;
        if (!is_numeric($payment) || $payment < 0 || $payment > 99999999) {
            Response::error('The payment must be a number of 0 or more.', 422);
        }

        try {
            $task_id = (new Task($this->db))->assign($service_request_id, $team_member_id, $manager_id, $payment);
        } catch (DomainException $e) {
            Response::error($e->getMessage(), 409);
        }
        Response::json(['success' => true, 'task_id' => $task_id], 201);
    }

    // Add a team member. They sign in with the email and password given here.
    public function addMember($input) {
        $data = UserInput::read($input, ['first_name', 'last_name', 'email', 'password', 'phone', 'address']);
        $problem = UserInput::problem($data, ['first_name', 'last_name', 'email', 'password']);
        if ($problem !== null) {
            Response::error($problem, 422);
        }
        $user = new User($this->db);
        if ($user->emailExists($data['email'])) {
            Response::error('Another account already uses this email.', 409);
        }
        $role_id = $this->db->query("SELECT r.id FROM roles r WHERE " . self::IS_MEMBER . " LIMIT 1")->fetchColumn();
        if ($role_id === false) {
            Response::error('Add the gardening_team_member role first.', 409);
        }
        $data['role_id'] = (int)$role_id;
        Response::json(['success' => true, 'data' => ['id' => $user->create($data)]], 201);
    }

    public function isMember($user_id) {
        $stmt = $this->db->prepare("SELECT u.id FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ? AND u.is_active = 1 AND " . self::IS_MEMBER);
        $stmt->execute([$user_id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }
}
