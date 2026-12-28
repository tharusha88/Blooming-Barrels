<?php
require_once __DIR__ . '/../utils/helpers.php';

// Read-only totals and recent events for the admin overview
class AdminStats {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    public function getTotals() {
        $users = $this->countWithGrowth('users', 'is_active = 1');
        $products = $this->countWithGrowth('products', 'is_active = 1');
        $orders = $this->countWithGrowth('order_history');
        $wishlist = $this->countWithGrowth('wishlist');
        $articles = $this->countWithGrowth('articles', "status = 'published'");
        $revenue = $this->db->query("SELECT COALESCE(SUM(total), 0) FROM order_history WHERE status NOT IN ('cancelled', 'refunded')")->fetchColumn();

        return [
            'totalUsers' => $users['total'],
            'userGrowth' => $users['growth'],
            'totalProducts' => $products['total'],
            'productGrowth' => $products['growth'],
            'totalOrders' => $orders['total'],
            'orderGrowth' => $orders['growth'],
            'totalWishlistItems' => $wishlist['total'],
            'wishlistGrowth' => $wishlist['growth'],
            'totalArticles' => $articles['total'],
            'totalRevenue' => (float)$revenue,
            'waiting' => $this->getWaiting()
        ];
    }

    // What someone has to look at now
    private function getWaiting() {
        $queries = [
            'pendingOrders' => "SELECT COUNT(*) FROM order_history WHERE status = 'pending'",
            'ordersToShip' => "SELECT COUNT(*) FROM order_history WHERE status = 'confirmed'",
            'requests' => "SELECT COUNT(*) FROM service_requests WHERE status = 'queued'",
            'outOfStock' => "SELECT COUNT(*) FROM products WHERE is_active = 1 AND stock_quantity <= 0",
            'lowStock' => "SELECT COUNT(*) FROM products WHERE is_active = 1 AND stock_quantity BETWEEN 1 AND 5",
            'drafts' => "SELECT COUNT(*) FROM articles WHERE status = 'draft'"
        ];
        return array_map(function ($query) {
            return (int)$this->db->query($query)->fetchColumn();
        }, $queries);
    }

    // The number of rows, and how many percent more there are than 30 days ago.
    // Growth is null when there was nothing to compare with. $table and $where are never user input.
    private function countWithGrowth($table, $where = '1 = 1') {
        $row = $this->db->query("
            SELECT COUNT(*) AS total, COALESCE(SUM(created_at >= NOW() - INTERVAL 30 DAY), 0) AS recent
            FROM $table
            WHERE $where
        ")->fetch(PDO::FETCH_ASSOC);
        $total = (int)$row['total'];
        $before = $total - (int)$row['recent'];
        return [
            'total' => $total,
            'growth' => $before > 0 ? round(($total - $before) / $before * 100, 1) : null
        ];
    }

    // The latest sign-ups, orders, articles, comments and bookings, newest first
    public function getRecentActivity($limit = 10) {
        $name = displayNameSql('u');
        // Kept as separate queries because the tables do not all use the same collation
        $queries = [
            'user' => "SELECT u.created_at AS happened_at, $name AS person, NULL AS detail, NULL AS amount
                       FROM users u ORDER BY u.created_at DESC LIMIT ?",
            'order' => "SELECT o.created_at AS happened_at, $name AS person, o.id AS detail, o.total AS amount
                        FROM order_history o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT ?",
            'article' => "SELECT COALESCE(a.published_at, a.publish_date, a.created_at) AS happened_at, $name AS person, a.title AS detail, NULL AS amount
                          FROM articles a JOIN users u ON a.author_id = u.id WHERE a.status = 'published' ORDER BY happened_at DESC LIMIT ?",
            'comment' => "SELECT c.created_at AS happened_at, $name AS person, a.title AS detail, NULL AS amount
                          FROM article_comments c JOIN users u ON c.user_id = u.id JOIN articles a ON c.article_id = a.id ORDER BY c.created_at DESC LIMIT ?",
            'booking' => "SELECT s.created_at AS happened_at, $name AS person, s.title AS detail, NULL AS amount
                          FROM service_requests s JOIN users u ON s.requested_by_user_id = u.id ORDER BY s.created_at DESC LIMIT ?"
        ];

        $events = [];
        foreach ($queries as $type => $query) {
            $stmt = $this->db->prepare($query);
            $stmt->bindValue(1, $limit, PDO::PARAM_INT);
            $stmt->execute();
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
                $events[] = [
                    'timestamp' => $row['happened_at'],
                    'description' => $this->describe($type, $row),
                    'type' => $type
                ];
            }
        }
        usort($events, function ($a, $b) {
            return strcmp((string)$b['timestamp'], (string)$a['timestamp']);
        });
        return array_slice($events, 0, $limit);
    }

    private function describe($type, $row) {
        switch ($type) {
            case 'user':
                return "{$row['person']} created an account";
            case 'order':
                return "{$row['person']} placed order {$row['detail']} for Rs " . number_format((float)$row['amount'], 2);
            case 'article':
                return "{$row['person']} published \"{$row['detail']}\"";
            case 'comment':
                return "{$row['person']} commented on \"{$row['detail']}\"";
            default:
                return "{$row['person']} booked \"{$row['detail']}\"";
        }
    }
}
