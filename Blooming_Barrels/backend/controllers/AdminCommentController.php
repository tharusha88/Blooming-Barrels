<?php
require_once __DIR__ . '/../models/ArticleComment.php';

class AdminCommentController {
    private $comments;

    public function __construct($db) {
        $this->comments = new ArticleComment($db);
    }

    // GET /admin/comments. Hidden comments are included.
    public function list() {
        Response::json(['success' => true, 'data' => $this->comments->getEvery()]);
    }

    // PUT /admin/comments/{id} {status}
    public function setStatus($id, $input) {
        $this->findOrStop($id);
        $status = textInput($input, 'status');
        if (!in_array($status, ['visible', 'hidden'], true)) {
            Response::error('A comment can be visible or hidden.', 422);
        }
        $this->comments->setStatus($id, $status);
        Response::json(['success' => true]);
    }

    // DELETE /admin/comments/{id}. The replies under it go too.
    public function delete($id) {
        $this->findOrStop($id);
        $this->comments->delete($id);
        Response::json(['success' => true]);
    }

    private function findOrStop($id) {
        if ($id === null || !$this->comments->getCommentWithUser($id)) {
            Response::error('We could not find that comment.', 404);
        }
    }
}
