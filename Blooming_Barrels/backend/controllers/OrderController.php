<?php
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../utils/helpers.php';

class OrderController {
    private $orderModel;
    public function __construct($db) {
        $this->orderModel = new Order($db);
    }

    // Only product ids and quantities are read from the items. Prices come from the products table.
    public function checkout($user_id, $data) {
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];
        if (empty($items)) {
            Response::error('Your cart is empty.', 422);
        }

        $quantities = [];
        foreach ($items as $item) {
            $product_id = is_array($item) ? positiveInt($item['product_id'] ?? null) : null;
            $quantity = is_array($item) ? positiveInt($item['quantity'] ?? null) : null;
            if ($product_id === null || $quantity === null) {
                Response::error('Each item needs a product and a whole number of at least 1.', 422);
            }
            $quantities[$product_id] = ($quantities[$product_id] ?? 0) + $quantity;
        }

        $delivery = $this->readDelivery($data);
        try {
            $order = $this->orderModel->createOrder($user_id, $quantities, $delivery);
        } catch (DomainException $e) {
            Response::error($e->getMessage(), 409);
        }
        Response::json(['success' => true, 'order_id' => $order['order_id'], 'total' => $order['total']], 201);
    }

    // Who the order goes to and where. Stops with a message for the customer when something is missing.
    private function readDelivery($data) {
        $delivery = [];
        foreach (['name' => 100, 'email' => 190, 'phone' => 30, 'address' => 500] as $field => $longest) {
            $delivery[$field] = textInput($data, $field);
            if ($delivery[$field] === '') {
                Response::error("Enter the $field for this order.", 422);
            }
            if (strlen($delivery[$field]) > $longest) {
                Response::error("The $field is too long.", 422);
            }
        }
        if (!filter_var($delivery['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('Enter an email address like name@example.com.', 422);
        }
        if (!preg_match('/^\+?\d{9,15}$/', preg_replace('/[\s()-]/', '', $delivery['phone']))) {
            Response::error('Enter a phone number with 9 to 15 digits.', 422);
        }
        return $delivery;
    }
}
