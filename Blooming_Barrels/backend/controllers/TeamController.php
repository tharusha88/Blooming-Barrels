<?php
error_log('DEBUG: TeamController.php loaded at ' . __FILE__);
require_once __DIR__ . '/../config/Database.php';

class TeamController {
    private $db;
    public function __construct($db) { $this->db = $db; }

    public function listMembers() {
        // Join users with team_member_availability
    $stmt = $this->db->prepare("SELECT u.id, u.first_name, u.last_name, a.is_available, a.current_task_id FROM users u LEFT JOIN team_member_availability a ON u.id = a.user_id WHERE u.role_id = 5");
        $stmt->execute();
        $members = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $members]);
    }

    // Assign a service request to a team member
    public function assignTask($data) {
        try {
            $team_member_id = $data['team_member_id'];
            $service_request_id = $data['service_request_id'];
            $status = 'assigned';

            // Insert assignment
            $stmt = $this->db->prepare("INSERT INTO task_assignments (service_request_id, team_member_id, status) VALUES (?, ?, ?)");
            $stmt->execute([$service_request_id, $team_member_id, $status]);

            // Update availability
            $stmt2 = $this->db->prepare("UPDATE team_member_availability SET is_available = 0, current_task_id = ? WHERE user_id = ?");
            $stmt2->execute([$service_request_id, $team_member_id]);

            // Fetch service request details for task title/notes
            $srStmt = $this->db->prepare("SELECT title, description, created_by FROM service_requests WHERE id = ?");
            $srStmt->execute([$service_request_id]);
            $sr = $srStmt->fetch(PDO::FETCH_ASSOC);
            if (!$sr) throw new Exception('Service request not found');

            // Insert into tasks table
            $taskStmt = $this->db->prepare("INSERT INTO tasks (service_request_id, assigned_to_user_id, assigned_by_user_id, title, notes, status, priority) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $taskStmt->execute([
                $service_request_id,
                $team_member_id,
                isset($sr['created_by']) ? $sr['created_by'] : 1, // fallback to 1 if not set
                $sr['title'],
                $sr['description'],
                'assigned',
                'normal'
            ]);

            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }

    public function addMember($data) {
        $stmt = $this->db->prepare("INSERT INTO users (first_name, last_name, email, role_id, status) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([
            $data['first_name'],
            $data['last_name'],
            $data['email'],
            5, // role_id for team member
            $data['status']
        ]);
        $userId = $this->db->lastInsertId();
        // Insert into team_member_availability with is_available=1
        $stmt2 = $this->db->prepare("INSERT INTO team_member_availability (user_id, is_available) VALUES (?, 1)");
        $stmt2->execute([$userId]);
        echo json_encode(['success' => true]);
    }
}