<?php
require_once __DIR__ . '/../models/Task.php';

class PayrollController {
    private $tasks;
    public function __construct($db) { $this->tasks = new Task($db); }

    // Approved work and what it adds up to, for one team member or for everyone when null
    public function generateReport($team_member_id) {
        $tasks = $this->tasks->getAll(null, $team_member_id, 'approved');
        $total = round(array_sum(array_column($tasks, 'payment_amount')), 2);
        Response::json(['success' => true, 'data' => $tasks, 'total' => $total]);
    }
}
