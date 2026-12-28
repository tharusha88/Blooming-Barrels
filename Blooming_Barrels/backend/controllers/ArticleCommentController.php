<?php
require_once __DIR__ . '/../models/ArticleComment.php';

class ArticleCommentController {
    private $comments;

    public function __construct($db) {
        $this->comments = new ArticleComment($db);
    }

    // GET /api/article/{articleId}/comments
    public function getComments($articleId) {
        Response::json($this->comments->getCommentsByArticle($articleId));
    }

    // POST /api/article/{articleId}/comments. The author is always the signed-in user.
    public function addComment($articleId, $userId, $content, $parentId = null) {
        if ($articleId === null || !$this->comments->isPublishedArticle($articleId)) {
            Response::error('We could not find that article.', 404);
        }
        if ($content === '') {
            Response::error('Write something before you post.', 422);
        }
        if (strlen($content) > 5000) {
            Response::error('That comment is too long. Shorten it and try again.', 422);
        }
        if ($parentId !== null) {
            $parent = $this->comments->getCommentWithUser($parentId);
            if (!$parent || $parent['article_id'] !== $articleId) {
                Response::error('The comment you are replying to is no longer there.', 404);
            }
        }
        $id = $this->comments->addComment($articleId, $userId, $content, $parentId);
        Response::json($this->comments->getCommentWithUser($id), 201);
    }
}
