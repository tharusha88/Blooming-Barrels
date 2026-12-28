<?php
require_once __DIR__ . '/../models/Product.php';

class AdminProductController {
    // Care facts shown on the product page. They are kept together in the specifications column.
    const FACTS = ['light', 'water', 'handling', 'pot'];
    private $products;

    public function __construct($db) {
        $this->products = new Product($db);
    }

    // GET /admin/products. Products that are off sale are included.
    public function list() {
        Response::json(['success' => true, 'data' => $this->products->getEvery()]);
    }

    // GET /admin/categories
    public function listCategories() {
        Response::json(['success' => true, 'data' => $this->products->getCategories()]);
    }

    // POST /admin/products
    public function create($input) {
        $id = $this->save(null, $this->readInput($input, [
            'name' => '', 'description' => '', 'price' => null, 'stock_quantity' => 0, 'sku' => '',
            'category_id' => null, 'image_url' => '', 'specifications' => null, 'is_active' => 1
        ]), $input);
        Response::json(['success' => true, 'data' => $this->products->findAny($id)], 201);
    }

    // PUT /admin/products/{id}. Fields that are not sent stay as they are.
    public function update($id, $input) {
        $current = $this->find($id);
        $this->save($id, $this->readInput($input, $current), $input);
        Response::json(['success' => true, 'data' => $this->products->findAny($id)]);
    }

    // DELETE /admin/products/{id}. A product that was ever ordered has to stay, because the orders point to it.
    public function delete($id) {
        $this->find($id);
        if ($this->products->wasOrdered($id)) {
            Response::error('This product is part of past orders, so it cannot be deleted. Take it off sale instead.', 409);
        }
        $this->products->delete($id);
        Response::json(['success' => true]);
    }

    private function find($id) {
        $product = $id === null ? null : $this->products->findAny($id);
        if ($product === null) {
            Response::error('We could not find that product.', 404);
        }
        return $product;
    }

    private function save($id, $data, $input) {
        $new_category = textInput($input, 'new_category');
        if (mb_strlen($new_category) > 100) {
            Response::error('That category name is too long.', 422);
        }
        if ($data['sku'] !== null && $this->products->skuExists($data['sku'], $id ?? 0)) {
            Response::error('Another product already uses this SKU.', 409);
        }
        if ($new_category !== '') {
            $data['category_id'] = $this->products->categoryNamed($new_category);
        }
        return $this->products->save($id, $data);
    }

    // Checks the form and stops on the first problem. $current fills in whatever was not sent.
    private function readInput($input, $current) {
        $text = function ($field) use ($input, $current) {
            return array_key_exists($field, $input) ? textInput($input, $field) : (string)$current[$field];
        };
        $value = function ($field) use ($input, $current) {
            return array_key_exists($field, $input) ? $input[$field] : $current[$field];
        };
        $data = ['name' => $text('name'), 'description' => $text('description'), 'sku' => $text('sku') ?: null];
        if ($data['name'] === '' || mb_strlen($data['name']) > 255) {
            Response::error('Give the product a name of up to 255 characters.', 422);
        }
        if (mb_strlen($data['description']) > 5000 || mb_strlen((string)$data['sku']) > 100) {
            Response::error('The description or the SKU is too long.', 422);
        }

        $price = $value('price');
        if (!is_numeric($price) || $price <= 0 || $price > 99999999) {
            Response::error('Enter a price above 0.', 422);
        }
        $data['price'] = number_format((float)$price, 2, '.', '');

        $stock = filter_var($value('stock_quantity'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 0, 'max_range' => 1000000]]);
        if ($stock === false) {
            Response::error('Enter how many are in stock as a whole number of 0 or more.', 422);
        }
        $data['stock_quantity'] = $stock;

        $data['category_id'] = positiveInt($value('category_id')); // no category is allowed
        if ($data['category_id'] !== null && !$this->products->categoryExists($data['category_id'])) {
            Response::error('Choose a category from the list.', 422);
        }
        $data['image_url'] = pictureInput($text('image_url'));
        $data['is_active'] = filter_var($value('is_active'), FILTER_VALIDATE_BOOLEAN) ? 1 : 0;

        // An empty fact is removed. Facts this form does not know about are kept.
        $facts = is_array($current['specifications']) ? $current['specifications'] : [];
        $sent = is_array($input['specifications'] ?? null) ? $input['specifications'] : [];
        foreach (self::FACTS as $fact) {
            if (array_key_exists($fact, $sent)) {
                $facts[$fact] = mb_substr(textInput($sent, $fact), 0, 200);
            }
        }
        $facts = array_filter($facts, function ($fact) { return $fact !== ''; });
        $data['specifications'] = $facts ? json_encode($facts, JSON_UNESCAPED_UNICODE) : null;
        return $data;
    }
}
