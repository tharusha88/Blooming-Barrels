<?php

class DesignUpload {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // $userId is null when a visitor uploads without signing in
    public function saveUpload(?int $userId, string $imagePath, ?string $notes): int {
        $stmt = $this->db->prepare("INSERT INTO image_uploads (user_id, image_path, notes) VALUES (?, ?, ?)");
        $stmt->execute([$userId, $imagePath, $notes === '' ? null : $notes]);
        return (int)$this->db->lastInsertId();
    }

    public function getById(int $id): ?array {
        $stmt = $this->db->prepare("SELECT * FROM image_uploads WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }
}
