<?php
require_once __DIR__ . '/../utils/helpers.php';

class ArticleComment {
    private $db;
    public function __construct($db) {
        $this->db = $db;
    }

    private function selectSql() {
        return "SELECT ac.id, ac.article_id, ac.user_id, ac.parent_id, ac.content, ac.created_at,
                       " . displayNameSql('u') . " AS user_name
                FROM article_comments ac
                JOIN users u ON ac.user_id = u.id";
    }

    private function format($row) {
        $row['id'] = (int)$row['id'];
        $row['article_id'] = (int)$row['article_id'];
        $row['user_id'] = (int)$row['user_id'];
        $row['parent_id'] = $row['parent_id'] === null ? null : (int)$row['parent_id'];
        return $row;
    }

    public function getCommentsByArticle($articleId) {
        $stmt = $this->db->prepare($this->selectSql() . " WHERE ac.article_id = ? AND ac.status = 'visible' ORDER BY ac.created_at DESC, ac.id DESC");
        $stmt->execute([$articleId]);
        return array_map([$this, 'format'], $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function addComment($articleId, $userId, $content, $parentId = null) {
        $sql = "INSERT INTO article_comments (article_id, user_id, parent_id, content, status) VALUES (?, ?, ?, ?, 'visible')";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$articleId, $userId, $parentId, $content]);
        return (int)$this->db->lastInsertId();
    }

    public function getCommentWithUser($id) {
        $stmt = $this->db->prepare($this->selectSql() . " WHERE ac.id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ? $this->format($row) : null;
    }

    // Every comment, newest first, hidden ones too. For the admin pages only.
    public function getEvery() {
        $rows = $this->db->query("SELECT ac.id, ac.article_id, ac.user_id, ac.parent_id, ac.content, ac.status, ac.created_at,
                                         " . displayNameSql('u') . " AS user_name, a.title AS article_title
                                  FROM article_comments ac
                                  JOIN users u ON ac.user_id = u.id
                                  JOIN articles a ON ac.article_id = a.id
                                  ORDER BY ac.created_at DESC, ac.id DESC")->fetchAll(PDO::FETCH_ASSOC);
        return array_map([$this, 'format'], $rows);
    }

    public function setStatus($id, $status) {
        $this->db->prepare("UPDATE article_comments SET status = ? WHERE id = ?")->execute([$status, $id]);
    }

    // The database deletes the replies along with it
    public function delete($id) {
        $this->db->prepare("DELETE FROM article_comments WHERE id = ?")->execute([$id]);
    }

    public function isPublishedArticle($articleId) {
        $stmt = $this->db->prepare("SELECT id FROM articles WHERE id = ? AND status = 'published'");
        $stmt->execute([$articleId]);
        return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
    }
}
