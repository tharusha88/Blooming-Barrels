<?php
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

// GET /api/articles (?all=1 adds drafts), GET, PUT and DELETE /api/articles/{id},
// POST /api/articles, PUT /api/articles/{id}/publish
function handleArticleRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/ArticleController.php';
    $articleController = new ArticleController($db);
    $has_id = isset($parts[0]);
    $id = positiveInt($parts[0] ?? null);
    $action = $parts[1] ?? '';

    if ($method === 'GET' && $action === '') {
        if ($has_id) {
            // The editor opens drafts by id, so admins do not need ?all=1 here
            $articleController->getOne($id, AuthMiddleware::hasRole(['admin']));
        }
        $articleController->getAll(($_GET['all'] ?? '') === '1' && AuthMiddleware::hasRole(['admin']));
    }

    $user = requireRole(['admin'], 'Only admins can change articles.');
    if ($method === 'POST' && !$has_id) {
        $articleController->create(getJsonInput(), $user['id']);
    } elseif ($method === 'PUT' && $has_id && $action === 'publish') {
        $articleController->publish($id);
    } elseif ($method === 'PUT' && $has_id && $action === '') {
        $articleController->update($id, getJsonInput());
    } elseif ($method === 'DELETE' && $has_id && $action === '') {
        $articleController->delete($id);
    } else {
        methodNotAllowed();
    }
}

// GET and POST /api/article/{id}/comments
function handleArticleCommentsRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/ArticleCommentController.php';
    $articleId = positiveInt($parts[0] ?? null);
    if ($articleId === null || ($parts[1] ?? '') !== 'comments') {
        Response::error('We could not find that page.', 404);
    }
    $commentController = new ArticleCommentController($db);
    if ($method === 'GET') {
        $commentController->getComments($articleId);
    } elseif ($method === 'POST') {
        $user = requireAuth('Please sign in to comment.');
        $data = getJsonInput();
        $commentController->addComment($articleId, $user['id'], textInput($data, 'content'), positiveInt($data['parent_id'] ?? null));
    } else {
        methodNotAllowed();
    }
}

// Older addresses for the same thing: POST /api/comments/add {article_id, content}
// and POST /api/comments/reply {article_id, comment_id, content}
function handleOldCommentRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/ArticleCommentController.php';
    $action = $parts[0] ?? '';
    if ($action !== 'add' && $action !== 'reply') {
        Response::error('We could not find that page.', 404);
    }
    if ($method !== 'POST') {
        methodNotAllowed();
    }
    $user = requireAuth('Please sign in to comment.');
    $data = getJsonInput();
    $parentId = $action === 'reply' ? positiveInt($data['comment_id'] ?? null) : null;
    if ($action === 'reply' && $parentId === null) {
        Response::error('Choose the comment you are replying to.', 422);
    }
    $commentController = new ArticleCommentController($db);
    $commentController->addComment(positiveInt($data['article_id'] ?? null), $user['id'], textInput($data, 'content'), $parentId);
}
