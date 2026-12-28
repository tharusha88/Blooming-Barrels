<?php
// Products, cart, wishlist, checkout and past orders

// GET /api/products?page=N and GET /api/products/{id}
function handleProductRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/ProductController.php';
    if ($method !== 'GET') {
        methodNotAllowed();
    }
    $productController = new ProductController($db);
    if (isset($parts[0])) {
        $productController->getProduct(positiveInt($parts[0]));
    }
    $productController->getProducts(positiveInt($_GET['page'] ?? 1, 100000) ?? 1, positiveInt($_GET['limit'] ?? 10, 100) ?? 10);
}

// GET, POST and PUT /api/cart, DELETE /api/cart/{product_id}
function handleCartRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/CartController.php';
    $user = requireAuth('Please sign in to use your cart.');
    $cartController = new CartController($db);
    switch ($method) {
        case 'GET':
            $cartController->getCart($user['id']);
            break;
        case 'POST':
            $cartController->addToCart($user['id'], getJsonInput());
            break;
        case 'PUT':
            $cartController->updateCartItem($user['id'], getJsonInput());
            break;
        case 'DELETE':
            $cartController->removeFromCart($user['id'], $parts[0] ?? null);
            break;
        default:
            methodNotAllowed();
    }
}

// GET and POST /api/wishlist, DELETE /api/wishlist/{product_id}
function handleWishlistRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/WishlistController.php';
    $user = requireAuth('Please sign in to use your wishlist.');
    $wishlistController = new WishlistController($db);
    switch ($method) {
        case 'GET':
            $wishlistController->getWishlist($user['id']);
            break;
        case 'POST':
            $wishlistController->addToWishlist($user['id'], getJsonInput());
            break;
        case 'DELETE':
            $wishlistController->removeFromWishlist($user['id'], $parts[0] ?? null);
            break;
        default:
            methodNotAllowed();
    }
}

// POST /api/checkout
function handleCheckoutRoute($method, $db) {
    require_once __DIR__ . '/../controllers/OrderController.php';
    if ($method !== 'POST') {
        methodNotAllowed();
    }
    $user = requireAuth('Please sign in to place an order.');
    $orderController = new OrderController($db);
    $orderController->checkout($user['id'], getJsonInput());
}

// GET /api/users/{id}/orders. People can only see their own.
function handleUserOrdersRoute($parts, $method, $db) {
    require_once __DIR__ . '/../controllers/OrderHistoryController.php';
    $user_id = positiveInt($parts[0] ?? null);
    if ($user_id === null || ($parts[1] ?? '') !== 'orders') {
        Response::error('We could not find that page.', 404);
    }
    if ($method !== 'GET') {
        methodNotAllowed();
    }
    $user = requireAuth('Please sign in to see your orders.');
    if ($user['id'] !== $user_id) {
        Response::error('You can only see your own orders.', 403);
    }
    $orderHistoryController = new OrderHistoryController($db);
    $orderHistoryController->getUserOrders($user_id);
}
