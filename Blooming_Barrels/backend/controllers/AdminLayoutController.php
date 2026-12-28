<?php
require_once __DIR__ . '/../models/DesignTemplate.php';

// The garden layouts shown on the Garden design page. Everyone can read them at GET /api/design-templates.
class AdminLayoutController {
    const LONGEST = ['title' => 255, 'description' => 2000, 'style' => 100, 'sunlight' => 100, 'size_label' => 100, 'budget_label' => 100];
    private $layouts;

    public function __construct($db) {
        $this->layouts = new DesignTemplate($db);
    }

    // POST /admin/layouts
    public function create($input) {
        $id = $this->layouts->save(null, $this->readInput($input, array_fill_keys(array_keys(self::LONGEST), '') + ['cover_image' => '']));
        Response::json(['success' => true, 'data' => $this->layouts->find($id)], 201);
    }

    // PUT /admin/layouts/{id}. Fields that are not sent stay as they are.
    public function update($id, $input) {
        $current = $this->findOrStop($id);
        $this->layouts->save($id, $this->readInput($input, $current));
        Response::json(['success' => true, 'data' => $this->layouts->find($id)]);
    }

    // DELETE /admin/layouts/{id}. Requests that used it are kept, without the link to the layout.
    public function delete($id) {
        $this->findOrStop($id);
        $this->layouts->delete($id);
        Response::json(['success' => true]);
    }

    private function findOrStop($id) {
        $layout = $id === null ? null : $this->layouts->find($id);
        if ($layout === null) {
            Response::error('We could not find that layout.', 404);
        }
        return $layout;
    }

    private function readInput($input, $current) {
        $data = [];
        foreach (self::LONGEST as $field => $longest) {
            $data[$field] = array_key_exists($field, $input) ? textInput($input, $field) : $current[$field];
            if (mb_strlen($data[$field]) > $longest) {
                Response::error('One of the answers is too long. Shorten it and try again.', 422);
            }
        }
        if ($data['title'] === '') {
            Response::error('Give the layout a name.', 422);
        }
        $data['cover_image'] = pictureInput(array_key_exists('cover_image', $input) ? textInput($input, 'cover_image') : $current['cover_image']);
        return $data;
    }
}
