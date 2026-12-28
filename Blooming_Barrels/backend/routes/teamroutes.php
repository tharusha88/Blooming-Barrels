<?php
require_once __DIR__ . '/../controllers/TeamController.php';
require_once __DIR__ . '/../controllers/ServiceRequestController.php';
require_once __DIR__ . '/../controllers/TaskController.php';
require_once __DIR__ . '/../controllers/PayrollController.php';

// /api/team-members, /api/service-requests, /api/tasks, /api/assign-task and /api/payroll-report.
// All of them need an admin.
function handleTeamRoute($endpoint, $parts, $method, $db) {
    $user = requireAdmin();
    $action = $parts[0] ?? '';
    $route = "$method $endpoint" . ($action === '' ? '' : "/$action");

    switch ($route) {
        case 'GET team-members':
            (new TeamController($db))->listMembers();
            break;
        case 'POST team-members':
            (new TeamController($db))->addMember(getJsonInput());
            break;
        case 'POST assign-task':
            (new TeamController($db))->assignTask(getJsonInput(), $user['id']);
            break;
        case 'GET service-requests':
            (new ServiceRequestController($db))->listRequests(filterId('id'));
            break;
        case 'POST service-requests/assign':
            (new ServiceRequestController($db))->assignRequest(getJsonInput());
            break;
        case 'GET tasks':
            (new TaskController($db))->listTasks(filterId('service_request_id'));
            break;
        case 'POST tasks/approve':
            $data = getJsonInput();
            (new TaskController($db))->approveTask(positiveInt($data['task_id'] ?? null));
            break;
        case 'GET payroll-report':
            (new PayrollController($db))->generateReport(filterId('team_member_id'));
            break;
        default:
            methodNotAllowed();
    }
}

// An id from the query string: null when it was left out, 0 (which matches nothing) when it is not an id
function filterId($name) {
    return isset($_GET[$name]) ? (positiveInt($_GET[$name]) ?? 0) : null;
}
