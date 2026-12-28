<?php

// GET /api/article_categories
function handleCategoryRoute($method, $db) {
    if ($method !== 'GET') {
        methodNotAllowed();
    }
    $query = "SELECT id, name FROM article_categories WHERE is_active = 1 ORDER BY name ASC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    Response::json($stmt->fetchAll(PDO::FETCH_ASSOC));
}
