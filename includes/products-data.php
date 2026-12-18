<?php
/**
 * ฟังก์ชันช่วยฝั่ง Server: ป้องกัน XSS, ดึงข้อมูลสินค้าจาก MySQL ผ่าน PDO และตรวจสอบฟอร์มสอบถาม (#b05)
 * - ใช้ Vanilla PHP + PDO + Prepared Statements
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/catalog-repository.php';

/**
 * ป้องกัน XSS ด้วย htmlspecialchars สำหรับแสดงข้อความใน HTML
 */
function h(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/**
 * ค้นหาสินค้าที่เผยแพร่อยู่จากฐานข้อมูลตามรหัส หากไม่พบคืนค่า null
 */
function find_product_by_id(string $productId, ?PDO $pdo = null): ?array
{
    $conn = $pdo ?? get_db_connection();
    return find_approved_product_by_identifier($conn, $productId);
}

/**
 * ตรวจสอบเบอร์โทรศัพท์ไทย (9-10 หลัก) หรือ LINE ID
 */
function is_valid_thai_phone_or_line(string $value): bool
{
    $trimmed = trim($value);
    if ($trimmed === '' || mb_strlen($trimmed, 'UTF-8') > 100) {
        return false;
    }

    $digitsOnly = preg_replace('/[\s-]/', '', $trimmed) ?? '';
    $isMobile   = preg_match('/^0[689]\d{8}$/', $digitsOnly) === 1;
    $isLandline = preg_match('/^0[2-7]\d{7,8}$/', $digitsOnly) === 1;
    $isLineId   = preg_match('/^@?[a-zA-Z0-9._-]{3,30}$/', $trimmed) === 1;

    return $isMobile || $isLandline || $isLineId;
}

/**
 * ล้าง Control Characters ที่ไม่พึงประสงค์ออกจากข้อความอินพุต
 */
function sanitize_text_input(string $value): string
{
    $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value);
    return trim($cleaned ?? $value);
}

/**
 * ตรวจสอบข้อมูลฟอร์มสอบถามสั่งซื้อสินค้าฝั่ง Server (อ้างอิงสินค้าจริงใน MySQL)
 *
 * @return array{errors: array<string, string>, data: array<string, mixed>, product: ?array<string, mixed>}
 */
function validate_inquiry_form(array $post, ?PDO $pdo = null): array
{
    $conn   = $pdo ?? get_db_connection();
    $errors = [];

    $productId  = sanitize_text_input((string) ($post['productId'] ?? ''));
    $buyerName  = sanitize_text_input((string) ($post['buyerName'] ?? ''));
    $contact    = sanitize_text_input((string) ($post['contact'] ?? ''));
    $rawQty     = sanitize_text_input((string) ($post['qty'] ?? ''));
    $targetDate = sanitize_text_input((string) ($post['targetDate'] ?? ''));
    $message    = sanitize_text_input((string) ($post['message'] ?? ''));
    $pdpaRaw    = $post['pdpa'] ?? '';
    $pdpa       = is_string($pdpaRaw) && $pdpaRaw !== '' && $pdpaRaw !== '0';

    $product = $productId !== '' ? find_approved_product_by_identifier($conn, $productId) : null;
    if ($product === null) {
        $errors['productId'] = 'ไม่พบสินค้าที่เลือก หรือสินค้ายังไม่เปิดจำหน่ายในขณะนี้';
        $product = find_default_approved_product($conn);
    }

    $nameLength = mb_strlen($buyerName, 'UTF-8');
    if ($nameLength < 2) {
        $errors['buyerName'] = 'กรุณากรอกชื่อผู้ซื้ออย่างน้อย 2 ตัวอักษร';
    } elseif ($nameLength > 100) {
        $errors['buyerName'] = 'ชื่อผู้ซื้อต้องไม่เกิน 100 ตัวอักษร';
    }

    if (!is_valid_thai_phone_or_line($contact)) {
        $errors['contact'] = 'กรุณากรอกเบอร์โทรไทย (เช่น 0812345678) หรือ LINE ID ที่ถูกต้อง';
    }

    $qty = filter_var(
        $rawQty,
        FILTER_VALIDATE_INT,
        ['options' => ['min_range' => 1, 'max_range' => 9999]]
    );
    if ($qty === false) {
        $errors['qty'] = 'กรุณาระบุจำนวนสินค้าเป็นตัวเลขระหว่าง 1 ถึง 9,999 ชิ้น';
        $qty           = 1;
    }

    if ($targetDate !== '') {
        $parsedDate = DateTime::createFromFormat('Y-m-d', $targetDate);
        $isValidFmt = $parsedDate !== false && $parsedDate->format('Y-m-d') === $targetDate;
        if (!$isValidFmt) {
            $errors['targetDate'] = 'รูปแบบวันที่ต้องการรับสินค้าไม่ถูกต้อง';
        } elseif ($targetDate < date('Y-m-d')) {
            $errors['targetDate'] = 'วันที่ต้องการรับสินค้าต้องไม่เป็นวันที่ผ่านมาแล้ว';
        }
    }

    if (mb_strlen($message, 'UTF-8') > 1000) {
        $errors['message'] = 'ข้อความถึงผู้ผลิตต้องไม่เกิน 1,000 ตัวอักษร';
    }

    if (!$pdpa) {
        $errors['pdpa'] = 'กรุณายอมรับเงื่อนไข PDPA ก่อนส่งข้อความ';
    }

    return [
        'errors'  => $errors,
        'product' => $product,
        'data'    => [
            'productId'   => $product !== null ? $product['id'] : '',
            'productDbId' => $product !== null ? (int) $product['dbId'] : 0,
            'buyerName'   => $buyerName,
            'contact'     => $contact,
            'qty'         => (int) $qty,
            'targetDate'  => $targetDate,
            'message'     => $message,
            'pdpa'        => $pdpa,
        ],
    ];
}
