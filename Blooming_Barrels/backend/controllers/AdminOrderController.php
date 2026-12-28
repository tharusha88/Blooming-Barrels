<?php
require_once __DIR__ . '/../models/AdminOrder.php';

class AdminOrderController {
    // In the order an order normally moves through them
    const STATUSES = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];
    private $orders;

    public function __construct($db) {
        $this->orders = new AdminOrder($db);
    }

    // GET /admin/orders?page=1&limit=10&status=&search=
    public function list() {
        $page = positiveInt($_GET['page'] ?? null, 100000) ?? 1;
        $limit = min(100, positiveInt($_GET['limit'] ?? null) ?? 10);
        $status = textInput($_GET, 'status');
        if ($status !== '' && !in_array($status, self::STATUSES, true)) {
            Response::error('Choose a status from the list.', 422);
        }
        $found = $this->orders->getPage($page, $limit, $status, mb_substr(textInput($_GET, 'search'), 0, 100));
        Response::json(['success' => true, 'data' => [
            'orders' => $found['orders'],
            'counts' => (object)$this->orders->countByStatus(),
            'pagination' => ['page' => $page, 'total' => $found['total'], 'totalPages' => max(1, (int)ceil($found['total'] / $limit))]
        ]]);
    }

    // PUT /admin/orders/{id} {status}
    public function setStatus($id, $input) {
        $status = textInput($input, 'status');
        if (!in_array($status, self::STATUSES, true)) {
            Response::error('Choose a status from the list.', 422);
        }
        if ($id === null) {
            Response::error('We could not find that order.', 404);
        }
        try {
            $this->orders->setStatus($id, $status);
        } catch (DomainException $e) {
            Response::error($e->getMessage(), 409);
        }
        Response::json(['success' => true]);
    }

    // GET /admin/sales
    public function sales() {
        Response::json(['success' => true, 'data' => [
            'months' => $this->orders->salesByMonth(12),
            'products' => $this->orders->bestSellers(8)
        ]]);
    }
}
