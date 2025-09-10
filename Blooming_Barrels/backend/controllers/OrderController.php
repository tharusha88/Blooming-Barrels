<?php
require_once __DIR__ . '/../models/Order.php';
class OrderController {
    private $orderModel;
    public function __construct($db) {
        $this->orderModel = new Order($db);
    }
    public function checkout($user_id, $items, $total) {
        try {
            if (empty($items)) {
                http_response_code(400);
                echo json_encode(['error' => 'No items in cart']);
                return;
            }
            
            if ($total <= 0) {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid total amount']);
                return;
            }
            
            $order_id = $this->orderModel->createOrder($user_id, $items, $total);
            echo json_encode(['success' => true, 'order_id' => $order_id]);
        } catch (Exception $e) {
            error_log('OrderController ERROR: ' . $e->getMessage());
            http_response_code(500);
            echo json_encode(['error' => 'Failed to create order']);
        }
    }
}
