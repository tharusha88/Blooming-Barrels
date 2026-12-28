<?php
require_once __DIR__ . '/../utils/helpers.php';

class Product {
  private $db;

  public function __construct($db) {
    $this->db = $db;
  }

  // One page of products that are on sale
  public function getAll($page, $limit) {
    $stmt = $this->db->prepare("
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
      ORDER BY p.id
      LIMIT ? OFFSET ?
    ");
    $stmt->bindValue(1, $limit, PDO::PARAM_INT);
    $stmt->bindValue(2, ($page - 1) * $limit, PDO::PARAM_INT);
    $stmt->execute();
    return array_map([$this, 'format'], $stmt->fetchAll(PDO::FETCH_ASSOC));
  }

  // One product that is on sale, or null
  public function getById($id) {
    $stmt = $this->db->prepare("
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.is_active = 1
    ");
    $stmt->execute([$id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    return $product ? $this->format($product) : null;
  }

  public function exists($id) {
    $stmt = $this->db->prepare("SELECT id FROM products WHERE id = ? AND is_active = 1");
    $stmt->execute([$id]);
    return $stmt->fetch(PDO::FETCH_ASSOC) !== false;
  }

  public function getTotal() {
    return (int)$this->db->query("SELECT COUNT(*) FROM products WHERE is_active = 1")->fetchColumn();
  }

  // Every product, newest first, with those that are off sale. For the admin pages only.
  public function getEvery() {
    $stmt = $this->db->query("
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    ");
    return array_map([$this, 'format'], $stmt->fetchAll(PDO::FETCH_ASSOC));
  }

  // One product, on sale or not, or null. For the admin pages only.
  public function findAny($id) {
    $stmt = $this->db->prepare("SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    return $product ? $this->format($product) : null;
  }

  // Adds a product when $id is null, or changes that one. Returns its id.
  public function save($id, $data) {
    $fields = ['name', 'description', 'price', 'stock_quantity', 'sku', 'category_id', 'image_url', 'specifications', 'is_active'];
    $values = array_map(function ($field) use ($data) { return $data[$field]; }, $fields);
    if ($id === null) {
      $marks = implode(', ', array_fill(0, count($fields), '?'));
      $this->db->prepare("INSERT INTO products (" . implode(', ', $fields) . ") VALUES ($marks)")->execute($values);
      return (int)$this->db->lastInsertId();
    }
    $this->db->prepare("UPDATE products SET " . implode(' = ?, ', $fields) . " = ? WHERE id = ?")->execute(array_merge($values, [$id]));
    return $id;
  }

  public function delete($id) {
    $this->db->prepare("DELETE FROM products WHERE id = ?")->execute([$id]);
  }

  public function wasOrdered($id) {
    $stmt = $this->db->prepare("SELECT 1 FROM order_items WHERE product_id = ? LIMIT 1");
    $stmt->execute([$id]);
    return $stmt->fetchColumn() !== false;
  }

  public function skuExists($sku, $except_id) {
    $stmt = $this->db->prepare("SELECT 1 FROM products WHERE sku = ? AND id <> ?");
    $stmt->execute([$sku, $except_id]);
    return $stmt->fetchColumn() !== false;
  }

  public function getCategories() {
    return $this->db->query("SELECT id, name FROM categories WHERE is_active = 1 ORDER BY name")->fetchAll(PDO::FETCH_ASSOC);
  }

  public function categoryExists($id) {
    $stmt = $this->db->prepare("SELECT 1 FROM categories WHERE id = ?");
    $stmt->execute([$id]);
    return $stmt->fetchColumn() !== false;
  }

  // The id of the category with this name, added first when there is none
  public function categoryNamed($name) {
    $stmt = $this->db->prepare("SELECT id FROM categories WHERE name = ? ORDER BY id LIMIT 1");
    $stmt->execute([$name]);
    $id = $stmt->fetchColumn();
    if ($id === false) {
      $this->db->prepare("INSERT INTO categories (name) VALUES (?)")->execute([$name]);
      $id = $this->db->lastInsertId();
    }
    return (int)$id;
  }

  private function format($product) {
    $stmt = $this->db->prepare("SELECT image_url, image_order FROM product_images WHERE product_id = ? ORDER BY image_order ASC, id ASC");
    $stmt->execute([$product['id']]);

    $product['id'] = (int)$product['id'];
    $product['price'] = (float)$product['price'];
    $product['stock_quantity'] = (int)$product['stock_quantity'];
    $product['is_active'] = (int)$product['is_active'];
    $product['image_url'] = assetUrl($product['image_url']);
    // Facts such as light and water, saved as JSON. An unreadable value counts as none.
    $facts = json_decode((string)$product['specifications'], true);
    $product['specifications'] = is_array($facts) && $facts ? $facts : null;
    $product['images'] = array_map(function ($image) {
      return ['url' => assetUrl($image['image_url']), 'order' => (int)$image['image_order']];
    }, $stmt->fetchAll(PDO::FETCH_ASSOC));
    return $product;
  }
}
