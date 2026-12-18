<?php
/**
 * JSON Endpoint (Read-Only) สำหรับดึงข้อมูลแค็ตตาล็อกจาก MySQL/MariaDB ผ่าน PDO
 * รองรับกรณีเข้าผ่าน index.html บน XAMPP
 */

declare(strict_types=1);

require_once __DIR__ . '/../includes/products-data.php';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

try {
    $pdo     = get_db_connection();
    $payload = fetch_full_catalog_payload($pdo);

    echo json_encode(
        [
            'ok'   => true,
            'data' => $payload,
        ],
        JSON_UNESCAPED_UNICODE
    );
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(
        [
            'ok'    => false,
            'error' => 'ไม่สามารถดึงข้อมูลจากฐานข้อมูลได้ในขณะนี้',
        ],
        JSON_UNESCAPED_UNICODE
    );
}
