<?php
require_once __DIR__ . '/../models/Database.php';

class PayrollController {
    private $db;
    public function __construct($db) { $this->db = $db; }

    public function generateReport($team_member_id) {
        $stmt = $this->db->prepare("SELECT t.*, u.name, u.role FROM tasks t JOIN users u ON t.assigned_to = u.id WHERE u.id = ? AND t.status = 'approved'");
        $stmt->execute([$team_member_id]);
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // Example: sum up task payments
        $total = array_sum(array_column($tasks, 'payment_amount'));
        echo json_encode(['success' => true, 'data' => $tasks, 'total' => $total]);
    }
}