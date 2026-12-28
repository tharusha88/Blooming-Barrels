<?php
require_once __DIR__ . '/../utils/helpers.php';

class Wishlist {
  private $db;

  public function __construct($db) {
    $this->db = $db;
  }

  public function getUserWishlist($user_id) {
    $stmt = $this->db->prepare("
      SELECT w.product_id, w.created_at, p.name, p.price, p.image_url
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.id DESC
    ");
    $stmt->execute([$user_id]);
    return array_map(function ($item) {
      return [
        'product_id' => (int)$item['product_id'],
        'name' => $item['name'],
        'product_name' => $item['name'],
        'price' => (float)$item['price'],
        'image_url' => assetUrl($item['image_url']),
        'created_at' => $item['created_at']
      ];
    }, $stmt->fetchAll(PDO::FETCH_ASSOC));
  }

  // Adding something that is already saved changes nothing
  public function addToWishlist($user_id, $product_id) {
    $stmt = $this->db->prepare("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id");
    $stmt->execute([$user_id, $product_id]);
  }

  public function removeFromWishlist($user_id, $product_id) {
    $stmt = $this->db->prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?");
    $stmt->execute([$user_id, $product_id]);
  }
}
