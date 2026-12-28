<?php
// backend/controllers/CartController.php
require_once __DIR__ . '/../models/Cart.php';
require_once __DIR__ . '/../models/Product.php';

class CartController {
  const MAX_QUANTITY = 999;
  private $cartModel;
  private $productModel;

  public function __construct($db) {
    $this->cartModel = new Cart($db);
    $this->productModel = new Product($db);
  }

  // Every cart call answers with the whole cart
  public function getCart($user_id) {
    Response::json(['items' => $this->cartModel->getUserCart($user_id)]);
  }

  public function addToCart($user_id, $data) {
    $product_id = $this->readProductId($data);
    $quantity = $this->readQuantity($data);
    if (!$this->productModel->exists($product_id)) {
      Response::error('We could not find that product.', 404);
    }
    if (!$this->cartModel->addToCart($user_id, $product_id, $quantity, self::MAX_QUANTITY)) {
      Response::error('You can have up to ' . self::MAX_QUANTITY . ' of one product in your cart.', 422);
    }
    $this->getCart($user_id);
  }

  public function updateCartItem($user_id, $data) {
    $product_id = $this->readProductId($data);
    $quantity = $this->readQuantity($data);
    if ($this->cartModel->getQuantity($user_id, $product_id) === 0) {
      Response::error('That product is not in your cart.', 404);
    }
    $this->cartModel->updateCartItem($user_id, $product_id, $quantity);
    $this->getCart($user_id);
  }

  public function removeFromCart($user_id, $product_id) {
    $this->cartModel->removeFromCart($user_id, $this->readProductId(['product_id' => $product_id]));
    $this->getCart($user_id);
  }

  private function readProductId($data) {
    $product_id = positiveInt($data['product_id'] ?? null);
    if ($product_id === null) {
      Response::error('Choose a product first.', 422);
    }
    return $product_id;
  }

  private function readQuantity($data) {
    $quantity = positiveInt($data['quantity'] ?? null, self::MAX_QUANTITY);
    if ($quantity === null) {
      Response::error('Quantity must be a whole number from 1 to ' . self::MAX_QUANTITY . '.', 422);
    }
    return $quantity;
  }
}
