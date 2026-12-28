<?php
require_once __DIR__ . '/../../utils/helpers.php';

class ServiceRequest {
    private $db;
    public function __construct($db) {
        $this->db = $db;
    }

    public function create($data) {
        $sql = "INSERT INTO service_requests (requested_by_user_id, template_id, title, description, location, preferred_date, attachments, priority, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            $data['requested_by_user_id'],
            $data['template_id'],
            $data['title'],
            $data['description'],
            $data['location'],
            $data['preferred_date'],
            $data['attachments'],
            $data['priority'],
            $data['status']
        ]);
        return (int)$this->db->lastInsertId();
    }

    // Every request, newest first, or only the one with this id
    public function getAll($id = null) {
        $stmt = $this->db->prepare("
            SELECT s.*, " . displayNameSql('u') . " AS requested_by_name, u.phone AS requested_by_phone
            FROM service_requests s
            JOIN users u ON s.requested_by_user_id = u.id
            " . ($id === null ? '' : 'WHERE s.id = ?') . "
            ORDER BY s.created_at DESC, s.id DESC
        ");
        $stmt->execute($id === null ? [] : [$id]);
        return array_map(function ($request) {
            $request['id'] = (int)$request['id'];
            $request['attachments'] = json_decode((string)$request['attachments'], true) ?: [];
            return $request;
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    // Sets who will do the work and when. Use Task::assign() to create the task as well.
    public function setSchedule($id, $assigned_to, $schedule) {
        $stmt = $this->db->prepare("UPDATE service_requests SET assigned_to = ?, schedule = ? WHERE id = ?");
        $stmt->execute([$assigned_to, $schedule, $id]);
    }

    public function updateDetails($id, $priority, $schedule) {
        $this->db->prepare("UPDATE service_requests SET priority = ?, schedule = ? WHERE id = ?")->execute([$priority, $schedule, $id]);
    }

    // Puts a cancelled request back in the queue, with nobody on it. Task::cancelRequest() does the opposite.
    public function reopen($id) {
        $this->db->prepare("UPDATE service_requests SET status = 'queued', assigned_to = NULL WHERE id = ?")->execute([$id]);
    }

    public function templateExists($id) {
        $stmt = $this->db->prepare("SELECT id FROM design_templates WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }
}
