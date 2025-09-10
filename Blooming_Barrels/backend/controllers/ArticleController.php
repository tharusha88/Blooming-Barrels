<?php
require_once __DIR__ . '/../models/Article.php';
require_once __DIR__ . '/../config/database.php';

class ArticleController {
    // Publish an article (set status to 'published', set published_at and updated_at)
    public function publish($id) {
        $article = $this->article->readOne($id);
        if (!$article) {
            http_response_code(404);
            echo json_encode(['error' => 'Article not found']);
            exit;
        }
        if ($article['status'] === 'published') {
            http_response_code(400);
            echo json_encode(['error' => 'Article is already published']);
            exit;
        }
        $data = $article;
        $data['status'] = 'published';
        $data['published_at'] = date('Y-m-d H:i:s');
        $data['updated_at'] = date('Y-m-d H:i:s');
        $success = $this->article->update($id, $data);
        if ($success) {
            $updated = $this->article->readOne($id);
            header('Content-Type: application/json');
            echo json_encode($updated);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to publish article']);
        }
    }
    private $article;

    public function __construct() {
        $database = new Database();
        $db = $database->getConnection();
        $this->article = new Article($db);
    }

    public function getAll() {
        return $this->article->readAll();
    }

    public function getOne($id) {
        return $this->article->readOne($id);
    }

    public function create($data) {
        return $this->article->create($data);
    }

    public function update($id, $data) {
        return $this->article->update($id, $data);
    }

    public function delete($id) {
        return $this->article->delete($id);
    }
}
