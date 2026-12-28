<?php
// backend/controllers/WishlistController.php
require_once __DIR__ . '/../models/Wishlist.php';
require_once __DIR__ . '/../models/Product.php';

class WishlistController {
  private $wishlistModel;
  private $productModel;

  public function __construct($db) {
    $this->wishlistModel = new Wishlist($db);
    $this->productModel = new Product($db);
  }

  // Every wishlist call answers with the whole wishlist
  public function getWishlist($user_id) {
    Response::json(['success' => true, 'items' => $this->wishlistModel->getUserWishlist($user_id)]);
  }

  public function addToWishlist($user_id, $data) {
    $product_id = positiveInt($data['product_id'] ?? null);
    if ($product_id === null || !$this->productModel->exists($product_id)) {
      Response::error('We could not find that product.', 404);
    }
    $this->wishlistModel->addToWishlist($user_id, $product_id);
    $this->getWishlist($user_id);
  }

  public function removeFromWishlist($user_id, $product_id) {
    $product_id = positiveInt($product_id);
    if ($product_id === null) {
      Response::error('Choose a product first.', 422);
    }
    $this->wishlistModel->removeFromWishlist($user_id, $product_id);
    $this->getWishlist($user_id);
  }
}
