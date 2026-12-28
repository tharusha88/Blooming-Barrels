<?php
require_once __DIR__ . '/../api/Models/ServiceRequest.php';
require_once __DIR__ . '/TeamController.php';

class ServiceRequestController {
    private $db;
    private $requests;

    public function __construct($db) {
        $this->db = $db;
        $this->requests = new ServiceRequest($db);
    }

    public function listRequests($id = null) {
        Response::json(['success' => true, 'data' => $this->requests->getAll($id)]);
    }

    // POST /api/service-requests/assign {id, assigned_to, schedule}
    public function assignRequest($data) {
        $id = positiveInt($data['id'] ?? null);
        if ($id === null || !$this->requests->getAll($id)) {
            Response::error('We could not find that service request.', 404);
        }
        $assigned_to = positiveInt($data['assigned_to'] ?? null);
        if ($assigned_to === null || !(new TeamController($this->db))->isMember($assigned_to)) {
            Response::error('Choose a member of the gardening team.', 422);
        }
        $schedule = textInput($data, 'schedule');
        $time = $schedule === '' ? null : strtotime($schedule);
        if ($time === false) {
            Response::error('Enter the visit as a date and time, for example 2026-03-14 09:00.', 422);
        }
        $this->requests->setSchedule($id, $assigned_to, $time === null ? null : date('Y-m-d H:i:s', $time));
        Response::json(['success' => true]);
    }
}
