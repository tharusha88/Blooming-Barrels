<?php
require_once __DIR__ . '/../utils/helpers.php';

class Cart {
  private $db;

  public function __construct($db) {
    $this->db = $db;
  }

  public function getUserCart($user_id) {
    $stmt = $this->db->prepare("
      SELECT c.product_id, c.quantity, p.name AS product_name, p.price, p.image_url
      FROM cart c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ? AND p.is_active = 1
      ORDER BY c.id
    ");
    $stmt->execute([$user_id]);
    return array_map(function ($item) {
      return [
        'product_id' => (int)$item['product_id'],
        'quantity' => (int)$item['quantity'],
        'product_name' => $item['product_name'],
        'price' => (float)$item['price'],
        'image_url' => assetUrl($item['image_url'])
      ];
    }, $stmt->fetchAll(PDO::FETCH_ASSOC));
  }

  // How many of this product are in the cart. 0 means it is not there.
  public function getQuantity($user_id, $product_id) {
    $stmt = $this->db->prepare("SELECT quantity FROM cart WHERE user_id = ? AND product_id = ?");
    $stmt->execute([$user_id, $product_id]);
    return (int)$stmt->fetchColumn();
  }

  // Adds to the quantity when the product is already in the cart. Returns false above $max.
  public function addToCart($user_id, $product_id, $quantity, $max) {
    $this->db->beginTransaction();
    try {
      // The cart table allows the same product twice, so two quick clicks must take turns
      $this->db->prepare("SELECT id FROM users WHERE id = ? FOR UPDATE")->execute([$user_id]);
      $current = $this->getQuantity($user_id, $product_id);
      if ($current + $quantity > $max) {
        $this->db->rollBack();
        return false;
      }
      if ($current > 0) {
        $this->updateCartItem($user_id, $product_id, $current + $quantity);
      } else {
        $stmt = $this->db->prepare("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)");
        $stmt->execute([$user_id, $product_id, $quantity]);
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

  public function removeFromCart($user_id, $product_id) {
    $stmt = $this->db->prepare("DELETE FROM cart WHERE user_id = ? AND product_id = ?");
    $stmt->execute([$user_id, $product_id]);
  }

  public function updateCartItem($user_id, $product_id, $quantity) {
    $stmt = $this->db->prepare("UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?");
    $stmt->execute([$quantity, $user_id, $product_id]);
  }
}
