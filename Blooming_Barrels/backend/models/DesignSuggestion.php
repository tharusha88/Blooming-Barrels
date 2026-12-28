<?php
require_once __DIR__ . '/DesignTemplate.php';

class DesignSuggestion {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // Stored suggestions, best score first: for one upload, or for all of them when $uploadId is null.
    // `id` is the design's own id, so a suggestion can be booked like any other design.
    public function getAll(?int $uploadId = null): array {
        $stmt = $this->db->prepare("
            SELECT dt.*, ds.image_url, ds.score
            FROM design_suggestions ds
            JOIN design_templates dt ON ds.template_id = dt.id
            " . ($uploadId === null ? '' : 'WHERE ds.upload_id = ?') . "
            ORDER BY ds.score DESC, ds.created_at DESC
        ");
        $stmt->execute($uploadId === null ? [] : [$uploadId]);

        $templates = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            if (isset($templates[$row['id']])) {
                continue; // the same design can be suggested for several photos
            }
            $template = DesignTemplate::format($row);
            if (!empty($row['image_url'])) {
                $template['cover_image'] = assetUrl($row['image_url'], '/');
            }
            $template['score'] = (float)$row['score'];
            $templates[$row['id']] = $template;
        }
        return array_values($templates);
    }
}
