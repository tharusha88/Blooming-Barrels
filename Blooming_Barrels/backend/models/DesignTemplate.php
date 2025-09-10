<?php

class DesignTemplate {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function getAll(): array {
        $stmt = $this->db->prepare("SELECT id, title, description, style, sunlight, size_label, budget_label, cover_image, diy_pdf, created_at FROM design_templates ORDER BY id DESC");
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($rows as &$row) {
            // Normalize asset URLs
            $row['cover_image'] = $this->normalizePath($row['cover_image']);
            $row['diy_pdf'] = $this->normalizePath($row['diy_pdf']);
        }
        unset($row);
        return $rows;
    }

    private function normalizePath($path) {
        if (empty($path)) {
            return '';
        }
        // If already an absolute URL
        if (strpos($path, 'http://') === 0 || strpos($path, 'https://') === 0) {
            return $path;
        }
        // Ensure leading slash
        if ($path[0] !== '/') {
            $path = '/' . $path;
        }
        return $path;
    }
}


