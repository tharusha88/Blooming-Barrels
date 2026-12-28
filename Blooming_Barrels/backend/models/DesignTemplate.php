<?php
require_once __DIR__ . '/../utils/helpers.php';

class DesignTemplate {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function getAll(): array {
        $stmt = $this->db->prepare("SELECT id, title, description, style, sunlight, size_label, budget_label, cover_image, diy_pdf, created_at FROM design_templates ORDER BY id");
        $stmt->execute();
        return array_map([self::class, 'format'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    // One layout, or null
    public function find(int $id): ?array {
        $stmt = $this->db->prepare("SELECT * FROM design_templates WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ? self::format($row) : null;
    }

    // Adds a layout when $id is null, or changes that one. Returns its id.
    public function save(?int $id, array $data): int {
        $fields = ['title', 'description', 'style', 'sunlight', 'size_label', 'budget_label', 'cover_image'];
        $values = array_map(function ($field) use ($data) { return $data[$field]; }, $fields);
        if ($id === null) {
            $marks = implode(', ', array_fill(0, count($fields), '?'));
            $this->db->prepare("INSERT INTO design_templates (" . implode(', ', $fields) . ") VALUES ($marks)")->execute($values);
            return (int)$this->db->lastInsertId();
        }
        $this->db->prepare("UPDATE design_templates SET " . implode(' = ?, ', $fields) . " = ? WHERE id = ?")->execute(array_merge($values, [$id]));
        return $id;
    }

    public function delete(int $id): void {
        $this->db->prepare("DELETE FROM design_templates WHERE id = ?")->execute([$id]);
    }

    // The shape the Design page uses. Empty columns become empty strings.
    public static function format(array $row): array {
        return [
            'id' => (int)$row['id'],
            'title' => $row['title'],
            'description' => (string)$row['description'],
            'style' => (string)$row['style'],
            'sunlight' => (string)$row['sunlight'],
            'size_label' => (string)$row['size_label'],
            'budget_label' => (string)$row['budget_label'],
            'cover_image' => assetUrl($row['cover_image'], '/'),
            'diy_pdf' => assetUrl($row['diy_pdf'], '/'),
            'created_at' => $row['created_at']
        ];
    }
}
