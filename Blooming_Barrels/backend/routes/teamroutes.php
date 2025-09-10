
<?php
require_once __DIR__ . '/../controllers/TeamController.php';
require_once __DIR__ . '/../controllers/ServiceRequestController.php';
require_once __DIR__ . '/../controllers/TaskController.php';
require_once __DIR__ . '/../controllers/PayrollController.php';

$db = (new Database())->getConnection();
$teamController = new TeamController($db);
$serviceRequestController = new ServiceRequestController($db);
$taskController = new TaskController($db);
$payrollController = new PayrollController($db);

// Get the endpoint from the request URI
$uri = $_SERVER['REQUEST_URI'];
$uri_parts = explode('/', trim(parse_url($uri, PHP_URL_PATH), '/'));
$apiIndex = array_search('api', $uri_parts);
$endpoint = isset($uri_parts[$apiIndex + 1]) ? $uri_parts[$apiIndex + 1] : '';

// Assign a service request to a team member
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $endpoint === 'assign-task') {
    $data = json_decode(file_get_contents('php://input'), true);
    $teamController->assignTask($data);
    return;
}

// Team members
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $endpoint === 'team-members') {
    $teamController->listMembers();
    return;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $endpoint === 'team-members') {
    $data = json_decode(file_get_contents('php://input'), true);
    $teamController->addMember($data);
    return;
}

// Service requests
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $endpoint === 'service-requests') {
    $serviceRequestController->listRequests();
    return;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $endpoint === 'service-requests' && isset($uri_parts[$apiIndex + 2]) && $uri_parts[$apiIndex + 2] === 'assign') {
    $data = json_decode(file_get_contents('php://input'), true);
    $serviceRequestController->assignRequest($data);
    return;
}

// Tasks
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $endpoint === 'tasks') {
    $service_request_id = $_GET['service_request_id'] ?? null;
    $taskController->listTasks($service_request_id);
    return;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $endpoint === 'tasks' && isset($uri_parts[$apiIndex + 2]) && $uri_parts[$apiIndex + 2] === 'approve') {
    $data = json_decode(file_get_contents('php://input'), true);
    $taskController->approveTask($data['task_id']);
    return;
}

// Payroll
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $endpoint === 'payroll-report') {
    $team_member_id = $_GET['team_member_id'] ?? null;
    $payrollController->generateReport($team_member_id);
    return;
}