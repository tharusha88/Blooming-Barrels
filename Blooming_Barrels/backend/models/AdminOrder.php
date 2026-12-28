<?php
require_once __DIR__ . '/../utils/helpers.php';

// Every customer's orders, for the admin pages
class AdminOrder {
    const NOT_SALES = "('cancelled', 'refunded')";
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // One page of orders, newest first. $search looks at the order number, the customer and who it goes to.
    public function getPage($page, $limit, $status, $search) {
        $where = [];
        $params = [];
        if ($status !== '') {
            $where[] = 'o.status = ?';
            $params[] = $status;
        }
        if ($search !== '') {
            $like = '%' . addcslashes($search, '\\%_') . '%';
            $where[] = "(o.id = ? OR u.email LIKE ? OR " . displayNameSql('u') . " LIKE ? OR d.name LIKE ? OR d.email LIKE ?)";
            array_push($params, (int)ltrim($search, '#'), $like, $like, $like, $like);
        }
        $from = "FROM order_history o
                 JOIN users u ON o.user_id = u.id
                 LEFT JOIN order_delivery d ON d.order_id = o.id"
              . ($where ? ' WHERE ' . implode(' AND ', $where) : '');

        $stmt = $this->db->prepare("SELECT COUNT(*) $from");
        $stmt->execute($params);
        $total = (int)$stmt->fetchColumn();

        $offset = ($page - 1) * $limit; // both are whole numbers from the controller
        $stmt = $this->db->prepare("
            SELECT o.id, o.status, o.total, o.created_at, o.updated_at,
                   " . displayNameSql('u') . " AS customer, u.email AS customer_email,
                   d.name AS delivery_name, d.email AS delivery_email, d.phone AS delivery_phone, d.address AS delivery_address
            $from
            ORDER BY o.created_at DESC, o.id DESC
            LIMIT $limit OFFSET $offset
        ");
        $stmt->execute($params);
        $orders = array_map(function ($order) {
            $order['id'] = (int)$order['id'];
            $order['total'] = (float)$order['total'];
            return $order;
        }, $stmt->fetchAll(PDO::FETCH_ASSOC));
        return ['orders' => $this->withItems($orders), 'total' => $total];
    }

    // [status => how many orders]
    public function countByStatus() {
        $rows = $this->db->query("SELECT status, COUNT(*) FROM order_history GROUP BY status")->fetchAll(PDO::FETCH_KEY_PAIR);
        return array_map('intval', $rows);
    }

    // Moves an order on. Cancelling puts its items back in stock, and a cancelled order stays cancelled.
    // Throws DomainException, with a message for the admin, when that cannot be done.
    public function setStatus($id, $status) {
        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare("SELECT status FROM order_history WHERE id = ? FOR UPDATE");
            $stmt->execute([$id]);
            $current = $stmt->fetchColumn();
            if ($current === false) {
                throw new DomainException('We could not find that order.');
            }
            if ($current === 'cancelled' && $status !== 'cancelled') {
                throw new DomainException('This order was cancelled and its items are back in stock, so it cannot be reopened.');
            }
            if ($current !== $status) {
                if ($status === 'cancelled') {
                    $this->restock($id);
                }
                $this->db->prepare("UPDATE order_history SET status = ? WHERE id = ?")->execute([$status, $id]);
            }
            $this->db->commit();
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }
            throw $e;
        }
    }

    // What was sold in each of the last $months months, oldest first. Months without sales are included.
    public function salesByMonth($months) {
        $first = new DateTimeImmutable('first day of this month midnight');
        $first = $first->modify('-' . ($months - 1) . ' months');
        $stmt = $this->db->prepare("
            SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS orders, SUM(total) AS total
            FROM order_history
            WHERE created_at >= ? AND status NOT IN " . self::NOT_SALES . "
            GROUP BY month
        ");
        $stmt->execute([$first->format('Y-m-d H:i:s')]);
        $found = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), null, 'month');
        $result = [];
        for ($i = 0; $i < $months; $i++) {
            $month = $first->modify("+$i months")->format('Y-m');
            $result[] = [
                'month' => $month,
                'orders' => (int)($found[$month]['orders'] ?? 0),
                'total' => (float)($found[$month]['total'] ?? 0)
            ];
        }
        return $result;
    }

    // The products that brought in the most money, over all time
    public function bestSellers($limit) {
        return array_map(function ($row) {
            $row['id'] = (int)$row['id'];
            $row['sold'] = (int)$row['sold'];
            $row['total'] = (float)$row['total'];
            $row['image_url'] = assetUrl($row['image_url']);
            return $row;
        }, $this->db->query("
            SELECT p.id, p.name, p.image_url, SUM(i.quantity) AS sold, SUM(i.quantity * i.price) AS total
            FROM order_items i
            JOIN order_history o ON i.order_id = o.id
            JOIN products p ON i.product_id = p.id
            WHERE o.status NOT IN " . self::NOT_SALES . "
            GROUP BY p.id, p.name, p.image_url
            ORDER BY total DESC, p.id
            LIMIT " . (int)$limit)->fetchAll(PDO::FETCH_ASSOC));
    }

    private function restock($id) {
        $stmt = $this->db->prepare("SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY product_id");
        $stmt->execute([$id]);
        $add = $this->db->prepare("UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?");
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $item) {
            $add->execute([$item['quantity'], $item['product_id']]);
        }
    }

    private function withItems($orders) {
        if (!$orders) {
            return [];
        }
        $ids = array_column($orders, 'id');
        $marks = implode(', ', array_fill(0, count($ids), '?'));
        $stmt = $this->db->prepare("
            SELECT i.order_id, i.product_id, i.quantity, i.price, p.name, p.image_url
            FROM order_items i JOIN products p ON i.product_id = p.id
            WHERE i.order_id IN ($marks) ORDER BY i.id
        ");
        $stmt->execute($ids);
        $items = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $items[$row['order_id']][] = [
                'product_id' => (int)$row['product_id'],
                'name' => $row['name'],
                'quantity' => (int)$row['quantity'],
                'price' => (float)$row['price'],
                'image_url' => assetUrl($row['image_url'])
            ];
        }
        return array_map(function ($order) use ($items) {
            return $order + ['items' => $items[$order['id']] ?? []];
        }, $orders);
    }
}
