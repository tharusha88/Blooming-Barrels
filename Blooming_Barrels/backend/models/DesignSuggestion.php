<?php

class DesignSuggestion {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function getAll(): array {
        $stmt = $this->db->prepare("
            SELECT ds.*, dt.title, dt.description, dt.style, dt.sunlight, dt.size_label, dt.budget_label, dt.cover_image, dt.diy_pdf 
            FROM design_suggestions ds 
            LEFT JOIN design_templates dt ON ds.template_id = dt.id 
            ORDER BY ds.score DESC, ds.created_at DESC
        ");
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($rows as &$row) {
            // Normalize asset URLs
            if (!empty($row['cover_image'])) {
                $row['cover_image'] = $this->normalizePath($row['cover_image']);
            }
            if (!empty($row['diy_pdf'])) {
                $row['diy_pdf'] = $this->normalizePath($row['diy_pdf']);
            }
            if (!empty($row['image_url'])) {
                $row['image_url'] = $this->normalizePath($row['image_url']);
            }
        }
        unset($row);
        return $rows;
    }

    public function getByUploadId(int $uploadId): array {
        $stmt = $this->db->prepare("
            SELECT ds.*, dt.title, dt.description, dt.style, dt.sunlight, dt.size_label, dt.budget_label, dt.cover_image, dt.diy_pdf 
            FROM design_suggestions ds 
            LEFT JOIN design_templates dt ON ds.template_id = dt.id 
            WHERE ds.upload_id = :upload_id 
            ORDER BY ds.score DESC, ds.created_at DESC
        ");
        $stmt->bindValue(':upload_id', $uploadId, PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($rows as &$row) {
            // Normalize asset URLs
            if (!empty($row['cover_image'])) {
                $row['cover_image'] = $this->normalizePath($row['cover_image']);
            }
            if (!empty($row['diy_pdf'])) {
                $row['diy_pdf'] = $this->normalizePath($row['diy_pdf']);
            }
            if (!empty($row['image_url'])) {
                $row['image_url'] = $this->normalizePath($row['image_url']);
            }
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
