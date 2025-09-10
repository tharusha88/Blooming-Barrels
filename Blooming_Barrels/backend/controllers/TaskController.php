<?php
require_once __DIR__ . '/../config/Database.php';

class TaskController {
    private $db;
    public function __construct($db) { $this->db = $db; }

    public function listTasks($service_request_id) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE service_request_id = ?");
        $stmt->execute([$service_request_id]);
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $tasks]);
    }

    public function approveTask($task_id) {
        $stmt = $this->db->prepare("UPDATE tasks SET status = 'approved' WHERE id = ?");
        $stmt->execute([$task_id]);
        echo json_encode(['success' => true]);
    }
}