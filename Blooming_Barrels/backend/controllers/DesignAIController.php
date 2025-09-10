<?php
require_once __DIR__ . '/../models/DesignUpload.php';
require_once __DIR__ . '/../models/DesignTemplate.php';
require_once __DIR__ . '/../models/DesignSuggestion.php';

class DesignAIController {
    private $db;

    public function __construct($db) {
        $this->db = $db;
    }


    public function upload(): void {
        // Maximum file size in bytes (5MB)
        $maxFileSize = 5 * 1024 * 1024; // 5MB
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        
        // Handle multipart/form-data image upload
        $file = null;
        if (isset($_FILES['image'])) { $file = $_FILES['image']; }
        elseif (isset($_FILES['file'])) { $file = $_FILES['file']; }
        elseif (!empty($_FILES)) { $first = array_values($_FILES)[0]; if (is_array($first)) $file = $first; }

        if (!$file) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'No file received. Please select an image file (JPG, PNG, GIF, or WebP).']);
            return;
        }

        // Check file size
        if ($file['size'] > $maxFileSize) {
            $fileSizeMB = round($file['size'] / (1024 * 1024), 2);
            $maxSizeMB = $maxFileSize / (1024 * 1024);
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'error' => "File is too large ($fileSizeMB MB). Maximum allowed size is $maxSizeMB MB."
            ]);
            return;
        }

        // Check file type
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
        
        if (!in_array($mimeType, $allowedTypes)) {
            http_response_code(400);
            echo json_encode([
                'success' => false, 
                'error' => 'Invalid file type. Please upload a valid image (JPG, PNG, GIF, or WebP).'
            ]);
            return;
        }

        if ($file['error'] !== UPLOAD_ERR_OK) {
            $errMap = [
                UPLOAD_ERR_INI_SIZE => 'File exceeds server upload limit',
                UPLOAD_ERR_FORM_SIZE => 'File exceeds form upload limit',
                UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
                UPLOAD_ERR_NO_FILE => 'No file was uploaded',
                UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
                UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
                UPLOAD_ERR_EXTENSION => 'File upload stopped by extension',
            ];
            $msg = $errMap[$file['error']] ?? ('Upload error: ' . $file['error']);
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => $msg]);
            return;
        }

        // Create upload directory if it doesn't exist
        $uploadBase = __DIR__ . '/../public/uploads';
        $uploadDir = $uploadBase . '/ai/';
        
        // Log upload attempt
        error_log("Starting file upload. File info: " . print_r($file, true));
        
        // Ensure base upload directory exists
        if (!is_dir($uploadBase)) {
            error_log("Base upload directory does not exist. Attempting to create: $uploadBase");
            if (!@mkdir($uploadBase, 0777, true) && !is_dir($uploadBase)) {
                $error = error_get_last();
                error_log("Failed to create base upload directory: " . ($error['message'] ?? 'Unknown error'));
                http_response_code(500);
                echo json_encode([
                    'success' => false, 
                    'error' => 'Failed to create upload directory structure',
                    'details' => $error['message'] ?? ''
                ]);
                return;
            }
        }
        
        // Ensure AI directory exists
        if (!is_dir($uploadDir)) {
            error_log("AI upload directory does not exist. Attempting to create: $uploadDir");
            if (!@mkdir($uploadDir, 0777, true) && !is_dir($uploadDir)) {
                $error = error_get_last();
                error_log("Failed to create AI upload directory: " . ($error['message'] ?? 'Unknown error'));
                http_response_code(500);
                echo json_encode([
                    'success' => false, 
                    'error' => 'Failed to create upload directory',
                    'details' => $error['message'] ?? ''
                ]);
                return;
            }
        }
        
        // Ensure directory is writable
        if (!is_writable($uploadDir)) {
            $perms = substr(sprintf('%o', fileperms($uploadDir)), -4);
            error_log("Upload directory is not writable: $uploadDir (Current permissions: $perms)");
            http_response_code(500);
            echo json_encode([
                'success' => false, 
                'error' => 'Upload directory is not writable',
                'details' => 'Directory permissions: ' . $perms
            ]);
            return;
        }

        $tmpName = $file['tmp_name'];
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
        $fileName = 'garden_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
        $destPath = $uploadDir . $fileName;

        error_log("Attempting to move uploaded file from $tmpName to $destPath");
        
        // Verify the temp file exists and is readable
        if (!file_exists($tmpName)) {
            error_log("Temporary file does not exist: $tmpName");
            http_response_code(500);
            echo json_encode([
                'success' => false, 
                'error' => 'Temporary file not found',
                'details' => 'The uploaded file could not be found on the server.'
            ]);
            return;
        }
        
        if (!is_uploaded_file($tmpName)) {
            error_log("File was not uploaded via HTTP POST: $tmpName");
            http_response_code(500);
            echo json_encode([
                'success' => false, 
                'error' => 'Invalid file upload',
                'details' => 'The file was not uploaded through the HTTP POST method.'
            ]);
            return;
        }
        
        // Attempt to move the file
        $moveResult = @move_uploaded_file($tmpName, $destPath);
        if (!$moveResult) {
            $error = error_get_last();
            $errorMsg = $error ? $error['message'] : 'Unknown error';
            $sourcePerms = file_exists($tmpName) ? substr(sprintf('%o', fileperms($tmpName)), -4) : 'not found';
            $destDirPerms = is_dir(dirname($destPath)) ? substr(sprintf('%o', fileperms(dirname($destPath))), -4) : 'not found';
            $diskSpace = disk_free_space(dirname($destPath));
            
            error_log("Failed to move uploaded file. Error: $errorMsg");
            error_log("Source perms: $sourcePerms, Dest dir perms: $destDirPerms, Disk space: $diskSpace");
            
            http_response_code(500);
            echo json_encode([
                'success' => false, 
                'error' => 'Failed to save image',
                'details' => $errorMsg,
                'file_info' => [
                    'tmp_name' => $tmpName,
                    'destination' => $destPath,
                    'source_perms' => $sourcePerms,
                    'dest_dir_perms' => $destDirPerms,
                    'disk_space' => $diskSpace
                ]
            ]);
            return;
        }

        $publicPath = '/uploads/ai/' . $fileName;
        $userId = isset($_SESSION['user_id']) ? intval($_SESSION['user_id']) : null;

        $model = new DesignUpload($this->db);
        $saved = true; $id = null;
        try {
            $id = $model->saveUpload($userId, $publicPath, $_POST['notes'] ?? null);
        } catch (Exception $e) {
            error_log('DesignUpload save failed: ' . $e->getMessage());
            $saved = false;
        }

        echo json_encode(['success' => true, 'upload' => ['id' => $id, 'image' => $publicPath, 'db_saved' => $saved]]);
    }

    public function suggest(): void {
        // Get suggestions from design_suggestions table
        $uploadId = $_GET['upload_id'] ?? null;
        $suggestionModel = new DesignSuggestion($this->db);
        
        if ($uploadId) {
            // Get suggestions for specific upload
            $suggestions = $suggestionModel->getByUploadId(intval($uploadId));
        } else {
            // Get all suggestions
            $suggestions = $suggestionModel->getAll();
        }
        
        // Transform to match expected format
        $templates = [];
        foreach ($suggestions as $s) {
            $templates[] = [
                'id' => $s['id'],
                'title' => $s['title'] ?: 'AI Suggestion',
                'description' => $s['description'] ?: 'Generated design suggestion',
                'style' => $s['style'] ?: '',
                'sunlight' => $s['sunlight'] ?: '',
                'size_label' => $s['size_label'] ?: '',
                'budget_label' => $s['budget_label'] ?: '',
                'cover_image' => $s['image_url'] ?: $s['cover_image'] ?: '/images/hero-banner.png',
                'diy_pdf' => $s['diy_pdf'] ?: '',
                'score' => $s['score'] ?: 0,
                'created_at' => $s['created_at']
            ];
        }
        
        // Shuffle and get 3 random suggestions
        shuffle($templates);
        $randomSuggestions = array_slice($templates, 0, 3);
        echo json_encode(['success' => true, 'templates' => $randomSuggestions]);
    }

}


