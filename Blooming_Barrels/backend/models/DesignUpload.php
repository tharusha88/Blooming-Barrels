<?php

class DesignUpload {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function saveUpload(int $userId = null, string $imagePath, string $notes = null): int {
        $stmt = $this->db->prepare("INSERT INTO image_uploads (user_id, image_path, notes, created_at) VALUES (:user_id, :image_path, :notes, NOW())");
        if ($userId === null) {
            $stmt->bindValue(':user_id', null, PDO::PARAM_NULL);
        } else {
            $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        }
        $stmt->bindValue(':image_path', $imagePath, PDO::PARAM_STR);
        if ($notes === null || $notes === '') {
            $stmt->bindValue(':notes', null, PDO::PARAM_NULL);
        } else {
            $stmt->bindValue(':notes', $notes, PDO::PARAM_STR);
        }
        $stmt->execute();
        return intval($this->db->lastInsertId());
    }

    public function getById(int $id): ?array {
        $stmt = $this->db->prepare("SELECT * FROM image_uploads WHERE id = :id");
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }
}


