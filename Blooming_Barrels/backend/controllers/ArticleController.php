<?php
require_once __DIR__ . '/../models/Article.php';

class ArticleController {
    private $article;

    public function __construct($db) {
        $this->article = new Article($db);
    }

    public function getAll($with_drafts) {
        Response::json($this->article->readAll($with_drafts));
    }

    public function getOne($id, $with_drafts) {
        $article = $this->find($id);
        if ($article['status'] !== 'published' && !$with_drafts) {
            Response::error('We could not find that article.', 404);
        }
        // One view for each visit, however often the page is opened. Admins write the articles, so they are not counted.
        if (!$with_drafts && empty($_SESSION['articles_read'][$id])) {
            $_SESSION['articles_read'][$id] = true;
            $this->article->countView($id);
            $article['views_count']++;
        }
        Response::json($article);
    }

    public function create($input, $author_id) {
        $data = $this->readInput($input, [
            'title' => '', 'content' => '', 'excerpt' => '', 'category_id' => null,
            'status' => 'draft', 'featured_image' => ''
        ]);
        $id = $this->article->create($data, $author_id);
        Response::json(['success' => true, 'id' => $id, 'article' => $this->article->readOne($id)], 201);
    }

    public function update($id, $input) {
        $current = $this->find($id);
        $data = $this->readInput($input, $current);
        $this->save($id, $data, $current);
    }

    // Publish an article that is still a draft
    public function publish($id) {
        $current = $this->find($id);
        if ($current['status'] === 'published') {
            Response::error('This article is already published.', 409);
        }
        $data = $this->readInput(['status' => 'published'], $current);
        $this->save($id, $data, $current);
    }

    public function delete($id) {
        $this->find($id);
        $this->article->delete($id);
        Response::json(['success' => true]);
    }

    private function find($id) {
        $article = $id === null ? null : $this->article->readOne($id);
        if ($article === null) {
            Response::error('We could not find that article.', 404);
        }
        return $article;
    }

    private function save($id, $data, $current) {
        $now_published = $data['status'] === 'published' && $current['status'] !== 'published';
        $this->article->update($id, $data, $now_published);
        Response::json(['success' => true, 'article' => $this->article->readOne($id)]);
    }

    // The editable fields. Anything that was not sent keeps the value in $current.
    private function readInput($input, $current) {
        $data = [];
        foreach (['title', 'content', 'excerpt', 'status', 'featured_image'] as $field) {
            $data[$field] = array_key_exists($field, $input) ? textInput($input, $field) : (string)$current[$field];
        }
        $data['featured_image'] = storedPicture($data['featured_image']);
        $data['category_id'] = $current['category_id'];
        if (array_key_exists('category_id', $input)) {
            $data['category_id'] = positiveInt($input['category_id']); // nothing chosen is allowed
        }

        if ($data['title'] === '' || $data['content'] === '') {
            Response::error('An article needs a title and some content.', 422);
        }
        if (strlen($data['title']) > 255 || strlen($data['featured_image']) > 500) {
            Response::error('The title or the image address is too long.', 422);
        }
        if (!in_array($data['status'], ['draft', 'published'], true)) {
            Response::error('An article can be a draft or published.', 422);
        }
        if ($data['category_id'] !== null && !$this->article->categoryExists($data['category_id'])) {
            Response::error('Choose a category from the list.', 422);
        }
        return $data;
    }
}
