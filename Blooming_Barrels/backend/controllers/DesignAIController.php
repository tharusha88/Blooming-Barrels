<?php
require_once __DIR__ . '/../models/DesignUpload.php';
require_once __DIR__ . '/../models/DesignTemplate.php';
require_once __DIR__ . '/../models/DesignSuggestion.php';
require_once __DIR__ . '/../utils/helpers.php';

class DesignAIController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }

    // POST /api/design-ai/upload: form field `image`, and `notes` if wanted
    public function upload(?int $userId): void {
        // PHP drops the whole form when it is bigger than post_max_size
        if (empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > UPLOAD_MAX_SIZE) {
            Response::error('That photo is too large. Choose one under 5 MB.', 413);
        }
        $check = validateImageUpload($_FILES['image'] ?? null);
        if (isset($check['error'])) {
            Response::error($check['error'], 422);
        }

        $uploadDir = __DIR__ . '/../public/uploads/ai/';
        if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
            throw new Exception('Could not create the upload folder');
        }
        $fileName = 'garden_' . bin2hex(random_bytes(16)) . '.' . $check['extension'];
        if (!move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $fileName)) {
            throw new Exception('Could not save the uploaded photo');
        }

        $publicPath = '/uploads/ai/' . $fileName;
        try {
            $id = (new DesignUpload($this->db))->saveUpload($userId, $publicPath, textInput($_POST, 'notes'));
        } catch (Throwable $e) {
            unlink($uploadDir . $fileName); // do not keep a photo nothing points to
            throw $e;
        }
        Response::json(['success' => true, 'upload' => ['id' => $id, 'image' => $publicPath]], 201);
    }

    // GET /api/design-ai/suggest?notes=&upload_id=
    // Three suggestions stored for this upload, picked at random. When none are stored, three of
    // the shop's designs instead, with the ones that share most words with the notes first.
    public function suggest(): void {
        $uploadId = positiveInt($_GET['upload_id'] ?? null);
        $templates = (new DesignSuggestion($this->db))->getAll($uploadId);
        $matches = [];

        if (empty($templates)) {
            $templates = (new DesignTemplate($this->db))->getAll();
            $matches = $this->countMatches($templates, textInput($_GET, 'notes'));
        }
        shuffle($templates);
        if ($matches) {
            usort($templates, function ($a, $b) use ($matches) {
                return $matches[$b['id']] <=> $matches[$a['id']];
            });
        }
        Response::json(['success' => true, 'templates' => array_slice($templates, 0, 3)]);
    }

    // [design id => how many words of the notes appear in its text]
    private function countMatches(array $templates, string $notes): array {
        $words = array_unique(preg_split('/[^a-z0-9]+/', strtolower($notes), -1, PREG_SPLIT_NO_EMPTY));
        $words = array_filter($words, function ($word) {
            return strlen($word) > 3 && $word !== "with"; // short words match everything
        });
        $matches = [];
        foreach ($templates as $template) {
            $text = strtolower("{$template['title']} {$template['description']} {$template['style']} {$template['sunlight']}");
            $matches[$template['id']] = count(array_filter($words, function ($word) use ($text) {
                return strpos($text, $word) !== false;
            }));
        }
        return $matches;
    }
}
