<?php
require_once __DIR__ . '/../utils/helpers.php';

// Work given to gardening team members: tasks, task_assignments and team_member_availability
class Task {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // Tasks, newest first. Each filter is skipped when it is null.
    public function getAll($service_request_id = null, $user_id = null, $status = null) {
        $where = [];
        $params = [];
        $filters = ['t.service_request_id' => $service_request_id, 't.assigned_to_user_id' => $user_id, 't.status' => $status];
        foreach ($filters as $column => $value) {
            if ($value !== null) {
                $where[] = "$column = ?";
                $params[] = $value;
            }
        }
        $stmt = $this->db->prepare("
            SELECT t.*, s.location, " . displayNameSql('u') . " AS assigned_to_name
            FROM tasks t
            JOIN service_requests s ON t.service_request_id = s.id
            JOIN users u ON t.assigned_to_user_id = u.id
            " . ($where ? 'WHERE ' . implode(' AND ', $where) : '') . "
            ORDER BY t.created_at DESC, t.id DESC
        ");
        $stmt->execute($params);
        return array_map(function ($task) {
            $task['id'] = (int)$task['id'];
            $task['percent'] = (int)$task['percent'];
            $task['payment_amount'] = (float)$task['payment_amount'];
            return $task;
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    // One task, or null
    public function find($id) {
        $stmt = $this->db->prepare("SELECT * FROM tasks WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    // Records how far the work is. It counts as started once anything is done.
    public function updateProgress($id, $percent, $report, $payment_amount) {
        $stmt = $this->db->prepare("UPDATE tasks SET percent = ?, report = ?, payment_amount = ?, status = ? WHERE id = ?");
        $stmt->execute([$percent, $report, $payment_amount, $percent > 0 ? 'in_progress' : 'assigned', $id]);
    }

    // Cancels a service request and its unfinished work, and frees the people who were on it
    public function cancelRequest($service_request_id) {
        $this->db->beginTransaction();
        try {
            $open = "service_request_id = ? AND status NOT IN ('approved', 'cancelled')";
            $this->db->prepare("UPDATE team_member_availability SET is_available = 1, current_task_id = NULL
                                WHERE current_task_id IN (SELECT id FROM tasks WHERE $open)")->execute([$service_request_id]);
            $this->db->prepare("UPDATE tasks SET status = 'cancelled' WHERE $open")->execute([$service_request_id]);
            $this->db->prepare("UPDATE service_requests SET status = 'cancelled' WHERE id = ?")->execute([$service_request_id]);
            $this->db->commit();
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    // Gives a service request to a free team member. Returns the new task's id.
    // Throws DomainException, with a message for the manager, when it cannot be done.
    public function assign($service_request_id, $team_member_id, $manager_id, $payment_amount) {
        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare("SELECT title, description, priority, status FROM service_requests WHERE id = ? FOR UPDATE");
            $stmt->execute([$service_request_id]);
            $request = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$request) {
                throw new DomainException('We could not find that service request.');
            }
            if ($request['status'] === 'cancelled') {
                throw new DomainException('This request is cancelled. Open it again before you assign it.');
            }

            // Lock the member's own row, so two managers cannot give them work at the same moment
            $stmt = $this->db->prepare("SELECT id FROM users WHERE id = ? FOR UPDATE");
            $stmt->execute([$team_member_id]);
            $stmt = $this->db->prepare("SELECT is_available FROM team_member_availability WHERE user_id = ?");
            $stmt->execute([$team_member_id]);
            $available = $stmt->fetchColumn();
            if ($available !== false && (int)$available === 0) {
                throw new DomainException('That person is already on a job. Choose someone who is free.');
            }

            $stmt = $this->db->prepare("INSERT INTO task_assignments (service_request_id, team_member_id, status) VALUES (?, ?, 'assigned')");
            $stmt->execute([$service_request_id, $team_member_id]);

            $stmt = $this->db->prepare("INSERT INTO tasks (service_request_id, assigned_to_user_id, assigned_by_user_id, title, notes, status, priority, payment_amount) VALUES (?, ?, ?, ?, ?, 'assigned', ?, ?)");
            $stmt->execute([$service_request_id, $team_member_id, $manager_id, $request['title'], $request['description'], $request['priority'], $payment_amount]);
            $task_id = (int)$this->db->lastInsertId();

            $stmt = $this->db->prepare("INSERT INTO team_member_availability (user_id, is_available, current_task_id) VALUES (?, 0, ?) ON DUPLICATE KEY UPDATE is_available = 0, current_task_id = ?");
            $stmt->execute([$team_member_id, $task_id, $task_id]);

            $stmt = $this->db->prepare("UPDATE service_requests SET assigned_to = ?, status = 'assigned' WHERE id = ?");
            $stmt->execute([$team_member_id, $service_request_id]);

            $this->db->commit();
            return $task_id;
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    // Approves a task and frees the person who did it. When nothing is left to do on the
    // service request, that is marked completed too. Returns false if there is no such task.
    public function approve($task_id) {
        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare("SELECT service_request_id FROM tasks WHERE id = ? AND status <> 'cancelled' FOR UPDATE");
            $stmt->execute([$task_id]);
            $service_request_id = $stmt->fetchColumn();
            if ($service_request_id === false) {
                $this->db->rollBack();
                return false;
            }
            $this->db->prepare("UPDATE tasks SET status = 'approved', percent = 100 WHERE id = ?")->execute([$task_id]);
            $this->db->prepare("UPDATE team_member_availability SET is_available = 1, current_task_id = NULL WHERE current_task_id = ?")->execute([$task_id]);

            $stmt = $this->db->prepare("SELECT COUNT(*) FROM tasks WHERE service_request_id = ? AND status NOT IN ('approved', 'cancelled')");
            $stmt->execute([$service_request_id]);
            if ((int)$stmt->fetchColumn() === 0) {
                $this->db->prepare("UPDATE service_requests SET status = 'completed' WHERE id = ?")->execute([$service_request_id]);
            }
            $this->db->commit();
            return true;
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }
}
