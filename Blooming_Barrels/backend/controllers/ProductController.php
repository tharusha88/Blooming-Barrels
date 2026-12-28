<?php
require_once __DIR__ . '/../models/Product.php';

class ProductController {
  private $productModel;

  public function __construct($db) {
    $this->productModel = new Product($db);
  }

  public function getProducts($page = 1, $limit = 10) {
    $total = $this->productModel->getTotal();
    Response::json([
      'success' => true,
      'products' => $this->productModel->getAll($page, $limit),
      'totalProducts' => $total,
      'totalPages' => (int)ceil($total / $limit)
    ]);
  }

  public function getProduct($id) {
    $product = $id === null ? null : $this->productModel->getById($id);
    if ($product === null) {
      Response::error('We could not find that product.', 404);
    }
    Response::json(['success' => true, 'product' => $product]);
  }
}
