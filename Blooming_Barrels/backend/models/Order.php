<?php
class Order {
    private $db;
    public function __construct($db) {
        $this->db = $db;
    }

    // $quantities is [product id => quantity] and $delivery has name, email, phone and address. Prices come from the products table, never from the
    // customer. Throws DomainException, with a message for the customer, when something cannot be sold.
    public function createOrder($user_id, $quantities, $delivery, $status = 'confirmed') {
        ksort($quantities); // always lock products in the same order
        $this->db->beginTransaction();
        try {
            $productStmt = $this->db->prepare("SELECT id, name, price, stock_quantity FROM products WHERE id = ? AND is_active = 1 FOR UPDATE");
            $lines = [];
            $total_cents = 0;
            foreach ($quantities as $product_id => $quantity) {
                $productStmt->execute([$product_id]);
                $product = $productStmt->fetch(PDO::FETCH_ASSOC);
                $productStmt->closeCursor();
                if (!$product) {
                    throw new DomainException('A product in your order is no longer for sale. Remove it and try again.');
                }
                $stock = (int)$product['stock_quantity'];
                if ($stock < $quantity) {
                    throw new DomainException($stock > 0
                        ? "We only have $stock of {$product['name']} left. Lower the quantity and try again."
                        : "{$product['name']} is out of stock. Remove it and try again.");
                }
                $total_cents += (int)round($product['price'] * 100) * $quantity;
                $lines[] = [$product_id, $quantity, $product['price']];
            }
            $total = $total_cents / 100;

            $stmt = $this->db->prepare("INSERT INTO order_history (user_id, total, status, created_at) VALUES (?, ?, ?, NOW())");
            $stmt->execute([$user_id, number_format($total, 2, '.', ''), $status]);
            $order_id = (int)$this->db->lastInsertId();

            $stmt = $this->db->prepare("INSERT INTO order_delivery (order_id, name, email, phone, address) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$order_id, $delivery['name'], $delivery['email'], $delivery['phone'], $delivery['address']]);

            $itemStmt = $this->db->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
            $stockStmt = $this->db->prepare("UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?");
            $cartStmt = $this->db->prepare("DELETE FROM cart WHERE user_id = ? AND product_id = ?");
            foreach ($lines as list($product_id, $quantity, $price)) {
                $itemStmt->execute([$order_id, $product_id, $quantity, $price]);
                $stockStmt->execute([$quantity, $product_id]);
                $cartStmt->execute([$user_id, $product_id]);
            }

            $this->db->commit();
            return ['order_id' => $order_id, 'total' => $total];
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }
}
