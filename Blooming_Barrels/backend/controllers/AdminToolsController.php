<?php
require_once __DIR__ . '/../models/Backup.php';

class AdminToolsController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // POST /admin/upload: form field `image`. For products, layouts and care guides.
    public function upload() {
        // PHP drops the whole form when it is bigger than post_max_size
        if (empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > UPLOAD_MAX_SIZE) {
            Response::error('That photo is too large. Choose one under 5 MB.', 413);
        }
        $check = validateImageUpload($_FILES['image'] ?? null);
        if (isset($check['error'])) {
            Response::error($check['error'], 422);
        }
        $folder = __DIR__ . '/../public' . SHOP_UPLOADS;
        if (!is_dir($folder) && !mkdir($folder, 0755, true) && !is_dir($folder)) {
            throw new Exception('Could not create the upload folder');
        }
        $name = 'shop_' . bin2hex(random_bytes(16)) . '.' . $check['extension'];
        if (!move_uploaded_file($_FILES['image']['tmp_name'], $folder . $name)) {
            throw new Exception('Could not save the uploaded photo');
        }
        Response::json(['success' => true, 'data' => ['image' => pictureUrl(SHOP_UPLOADS . $name)]], 201);
    }

    // GET /admin/backup: the whole database as an SQL file
    public function backup() {
        set_time_limit(0);
        header('Content-Type: application/sql; charset=utf-8');
        header('Content-Disposition: attachment; filename="blooming_barrels-' . date('Y-m-d') . '.sql"');
        header('Cache-Control: no-store');
        (new Backup($this->db))->write();
        exit;
    }
}
