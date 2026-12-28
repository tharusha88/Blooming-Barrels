<?php
require_once __DIR__ . '/../utils/helpers.php';

class OrderHistory
{
    private $db;

    public function __construct($db)
    {
        $this->db = $db;
    }

    // Fetch all orders for a user, newest first, including items and product details
    public function getOrdersByUserId($user_id)
    {
        $stmt = $this->db->prepare("
            SELECT o.id, o.user_id, o.status, o.total, o.created_at, o.updated_at, d.address
            FROM order_history o
            LEFT JOIN order_delivery d ON d.order_id = o.id
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC, o.id DESC
        ");
        $stmt->execute([$user_id]);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $itemStmt = $this->db->prepare("
            SELECT oi.product_id, oi.quantity, oi.price, p.name, p.image_url
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
            ORDER BY oi.id
        ");
        foreach ($orders as &$order) {
            $itemStmt->execute([$order['id']]);
            $order['total'] = (float)$order['total'];
            $order['items'] = array_map(function ($item) {
                return [
                    'product_id' => (int)$item['product_id'],
                    'name' => $item['name'],
                    'quantity' => (int)$item['quantity'],
                    'price' => (float)$item['price'],
                    'image_url' => assetUrl($item['image_url'])
                ];
            }, $itemStmt->fetchAll(PDO::FETCH_ASSOC));
        }
        unset($order);
        return $orders;
    }
}
