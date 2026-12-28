<?php
require_once __DIR__ . '/../models/Task.php';
require_once __DIR__ . '/../api/Models/ServiceRequest.php';

// Changes to garden requests and the work on them. Reading, assigning and approving are in routes/teamroutes.php.
class AdminGardenController {
    private $requests;
    private $tasks;

    public function __construct($db) {
        $this->requests = new ServiceRequest($db);
        $this->tasks = new Task($db);
    }

    // PUT /admin/requests/{id}: any of priority, schedule and status.
    // The status can only be set to cancelled, or to queued to open a cancelled request again. Work decides the rest.
    public function updateRequest($id, $input) {
        $request = $id === null ? null : ($this->requests->getAll($id)[0] ?? null);
        if ($request === null) {
            Response::error('We could not find that service request.', 404);
        }

        $priority = array_key_exists('priority', $input) ? textInput($input, 'priority') : $request['priority'];
        if (!in_array($priority, ['low', 'normal', 'high'], true)) {
            Response::error('The priority can be low, normal or high.', 422);
        }
        $schedule = $request['schedule'];
        if (array_key_exists('schedule', $input)) {
            $sent = textInput($input, 'schedule');
            $time = $sent === '' ? null : strtotime($sent);
            if ($time === false) {
                Response::error('Enter the visit as a date and time.', 422);
            }
            $schedule = $time === null ? null : date('Y-m-d H:i:s', $time);
        }
        $status = array_key_exists('status', $input) ? textInput($input, 'status') : $request['status'];
        $allowed = $status === $request['status']
            || ($status === 'cancelled' && $request['status'] !== 'completed')
            || ($status === 'queued' && $request['status'] === 'cancelled');
        if (!$allowed) {
            Response::error('A finished request cannot be cancelled, and only a cancelled one can be opened again.', 409);
        }

        $this->requests->updateDetails($id, $priority, $schedule);
        if ($status !== $request['status']) {
            $status === 'cancelled' ? $this->tasks->cancelRequest($id) : $this->requests->reopen($id);
        }
        Response::json(['success' => true, 'data' => $this->requests->getAll($id)[0]]);
    }

    // PUT /admin/tasks/{id}: any of percent, report and payment_amount, until the work is approved
    public function updateTask($id, $input) {
        $task = $id === null ? null : $this->tasks->find($id);
        if ($task === null) {
            Response::error('We could not find that task.', 404);
        }
        if (in_array($task['status'], ['approved', 'cancelled'], true)) {
            Response::error('This work is closed, so it can no longer be changed.', 409);
        }
        $percent = filter_var($input['percent'] ?? $task['percent'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 100]]);
        if ($percent === false) {
            Response::error('Enter how much is done as a whole number from 0 to 100.', 422);
        }
        $payment = $input['payment_amount'] ?? $task['payment_amount'];
        if (!is_numeric($payment) || $payment < 0 || $payment > 99999999) {
            Response::error('The payment must be a number of 0 or more.', 422);
        }
        $report = array_key_exists('report', $input) ? textInput($input, 'report') : (string)$task['report'];
        if (mb_strlen($report) > 5000) {
            Response::error('That report is too long. Shorten it and try again.', 422);
        }
        $this->tasks->updateProgress($id, $percent, $report === '' ? null : $report, $payment);
        Response::json(['success' => true, 'data' => $this->tasks->find($id)]);
    }
}
