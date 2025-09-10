<?php
require_once __DIR__ . '/../models/DesignTemplate.php';

class DesignTemplateController {
    private $model;

    public function __construct($db) {
        $this->model = new DesignTemplate($db);
    }

    public function list(): void {
        try {
            $items = $this->model->getAll();
            echo json_encode(['success' => true, 'templates' => $items]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => 'Failed to fetch design templates']);
        }
    }
}


