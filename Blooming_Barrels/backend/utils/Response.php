<?php

class Response {
    public static function json($data, $status_code = 200) {
        http_response_code($status_code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        exit();
    }

    // Every error has the same shape: {"success": false, "error": "plain sentence"}
    public static function error($message, $status_code = 400) {
        self::json(['success' => false, 'error' => $message], $status_code);
    }
}
