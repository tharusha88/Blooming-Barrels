<?php
require_once __DIR__ . '/../models/DesignTemplate.php';

class DesignTemplateController {
    private $model;

    public function __construct($db) {
        $this->model = new DesignTemplate($db);
    }

    public function list(): void {
        Response::json(['success' => true, 'templates' => $this->model->getAll()]);
    }
}
