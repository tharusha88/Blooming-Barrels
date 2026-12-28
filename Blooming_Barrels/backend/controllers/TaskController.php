<?php
require_once __DIR__ . '/../models/Task.php';

class TaskController {
    private $tasks;
    public function __construct($db) { $this->tasks = new Task($db); }

    public function listTasks($service_request_id) {
        Response::json(['success' => true, 'data' => $this->tasks->getAll($service_request_id)]);
    }

    public function approveTask($task_id) {
        if ($task_id === null || !$this->tasks->approve($task_id)) {
            Response::error('We could not find that task.', 404);
        }
        Response::json(['success' => true]);
    }
}
