<?php
require_once __DIR__ . '/../config/Database.php';

class ServiceRequestController {
    private $db;
    public function __construct($db) { $this->db = $db; }

   public function listRequests() {
    header('Content-Type: application/json');
    try {
        $stmt = $this->db->prepare("SELECT * FROM service_requests");
        $stmt->execute();
        $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $requests]);
    } catch (Exception $e) {
        echo json_encode(['success' => false, 'data' => [], 'error' => $e->getMessage()]);
    }
}

    public function assignRequest($data) {
        $stmt = $this->db->prepare("UPDATE service_requests SET assigned_to = ?, schedule = ? WHERE id = ?");
        $stmt->execute([$data['assigned_to'], $data['schedule'], $data['id']]);
        echo json_encode(['success' => true]);
    }
}