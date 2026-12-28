<?php
require_once __DIR__ . '/../utils/helpers.php';

class Article {
    private $conn;
    private $table = "articles";

    public function __construct($db) {
        $this->conn = $db;
    }

    private function selectSql() {
        return "SELECT a.*, c.name AS category_name, " . displayNameSql('u') . " AS author,
                       COALESCE(a.published_at, a.publish_date, a.created_at) AS shown_date
                FROM " . $this->table . " a
                LEFT JOIN article_categories c ON a.category_id = c.id
                LEFT JOIN users u ON a.author_id = u.id";
    }

    private function format($row) {
        $text = strip_tags(str_replace('<', ' <', (string)$row['content']));
        $words = preg_split('/\s+/', trim($text), -1, PREG_SPLIT_NO_EMPTY);
        return [
            'id' => (int)$row['id'],
            'title' => $row['title'],
            'excerpt' => $row['excerpt'],
            'featured_image' => pictureUrl($row['featured_image']),
            'category_id' => $row['category_id'] === null ? null : (int)$row['category_id'],
            'category_name' => $row['category_name'],
            'author' => $row['author'],
            'author_id' => (int)$row['author_id'],
            'status' => $row['status'],
            'published_at' => $row['shown_date'],
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
            'read_time' => max(1, (int)ceil(count($words) / 200)), // minutes, at 200 words a minute
            'views_count' => (int)$row['views_count'],
            'rating_average' => (float)$row['rating_average'],
            'rating_count' => (int)$row['rating_count']
        ];
    }

    // Articles without their content, newest first. Drafts only when asked for.
    public function readAll($with_drafts = false) {
        $query = $this->selectSql()
            . ($with_drafts ? "" : " WHERE a.status = 'published'")
            . " ORDER BY shown_date DESC, a.id DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return array_map([$this, 'format'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    // One article with its content, or null
    public function readOne($id) {
        $stmt = $this->conn->prepare($this->selectSql() . " WHERE a.id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ? $this->format($row) + ['content' => $row['content']] : null;
    }

    // Counting a reader is not a change to the article, so its date stays
    public function countView($id) {
        $this->conn->prepare("UPDATE articles SET views_count = views_count + 1, updated_at = updated_at WHERE id = ?")->execute([$id]);
    }

    public function categoryExists($id) {
        $stmt = $this->conn->prepare("SELECT id FROM article_categories WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }

    // Create Article. Returns the new id.
    public function create($data, $author_id) {
        $query = "INSERT INTO " . $this->table . " 
                  (title, content, excerpt, author_id, category_id, status, featured_image, published_at) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, IF(?, NOW(), NULL))";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([
            $data['title'],
            $data['content'],
            $data['excerpt'],
            $author_id,
            $data['category_id'],
            $data['status'],
            $data['featured_image'],
            $data['status'] === 'published' ? 1 : 0
        ]);
        return (int)$this->conn->lastInsertId();
    }

    // Update article. $now_published is true when a draft is going live: it gets today's date,
    // unless it was published before. Editing a live article keeps its date.
    public function update($id, $data, $now_published) {
        $query = "UPDATE " . $this->table . " 
                  SET title = ?, content = ?, excerpt = ?, category_id = ?, status = ?, featured_image = ?,
                      published_at = IF(?, COALESCE(published_at, NOW()), published_at)
                  WHERE id = ?";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute([
            $data['title'],
            $data['content'],
            $data['excerpt'],
            $data['category_id'],
            $data['status'],
            $data['featured_image'],
            $now_published ? 1 : 0,
            $id
        ]);
    }

    // Delete article
    public function delete($id) {
        $stmt = $this->conn->prepare("DELETE FROM " . $this->table . " WHERE id = ?");
        return $stmt->execute([$id]);
    }
}
