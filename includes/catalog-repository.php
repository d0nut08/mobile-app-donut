<?php
/**
 * Catalog Repository — ดึงข้อมูลและบันทึกข้อมูลด้วย Vanilla PHP + PDO (Prepared Statements)
 * ขอบเขตตามข้อกำหนด: ใช้ SELECT (Read) และ INSERT (Create) เท่านั้น (ยังไม่พัฒนา UPDATE/DELETE)
 */

declare(strict_types=1);

/**
 * ดึงหมวดหมู่สินค้าที่เปิดแสดงผลจากตาราง categories
 */
function fetch_visible_categories(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT id, slug, name_th, name_en, icon, is_visible
         FROM categories
         WHERE is_visible = :is_visible
         ORDER BY sort_order ASC, id ASC'
    );
    $stmt->execute([':is_visible' => 1]);

    $rows = $stmt->fetchAll();
    $result = [];
    foreach ($rows as $row) {
        $result[] = [
            'id'      => (string) $row['slug'],
            'dbId'    => (int) $row['id'],
            'icon'    => (string) ($row['icon'] ?: $row['slug']),
            'nameTh'  => (string) $row['name_th'],
            'nameEn'  => (string) ($row['name_en'] ?: $row['name_th']),
            'visible' => (bool) $row['is_visible'],
        ];
    }

    return $result;
}

/**
 * ดึงมาตรฐานรับรองที่เปิดใช้งานจากตาราง standards
 */
function fetch_visible_standards(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT id, code, name_th, name_en, is_visible
         FROM standards
         WHERE is_visible = :is_visible
         ORDER BY id ASC'
    );
    $stmt->execute([':is_visible' => 1]);

    $rows = $stmt->fetchAll();
    $result = [];
    foreach ($rows as $row) {
        $result[] = [
            'id'      => (string) $row['name_th'],
            'dbId'    => (int) $row['id'],
            'code'    => (string) $row['code'],
            'nameTh'  => (string) $row['name_th'],
            'nameEn'  => (string) ($row['name_en'] ?: $row['name_th']),
            'visible' => (bool) $row['is_visible'],
        ];
    }

    return $result;
}

/**
 * ดึงรายชื่ออำเภอ/พื้นที่ของกลุ่มผู้ผลิตที่อนุมัติแล้ว
 */
function fetch_districts(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        "SELECT DISTINCT district
         FROM producers
         WHERE approval_status = :status
           AND district <> ''
         ORDER BY district ASC"
    );
    $stmt->execute([':status' => 'approved']);

    return array_map(
        static fn(array $row): string => (string) $row['district'],
        $stmt->fetchAll()
    );
}

/**
 * ดึงกลุ่มผู้ผลิตที่ผ่านการอนุมัติแล้ว (ไม่ดึง password_hash หรือข้อมูลลับ)
 */
function fetch_approved_producers(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT id, phone, email, name_th, name_en, district, address_detail,
                latitude, longitude, story_th, story_en, line_id,
                logo_path, cover_path, approval_status,
                show_phone, show_line, show_exact_address
         FROM producers
         WHERE approval_status = :status
         ORDER BY id ASC'
    );
    $stmt->execute([':status' => 'approved']);

    $rows = $stmt->fetchAll();
    $result = [];
    foreach ($rows as $row) {
        $showPhone        = (bool) $row['show_phone'];
        $showLine         = (bool) $row['show_line'];
        $showExactAddress = (bool) $row['show_exact_address'];

        $result[] = [
            'id'               => (string) $row['id'],
            'nameTh'           => (string) $row['name_th'],
            'nameEn'           => (string) ($row['name_en'] ?? ''),
            'district'         => (string) $row['district'],
            'addressDetail'    => $showExactAddress ? (string) ($row['address_detail'] ?? '') : '',
            'storyTh'          => (string) ($row['story_th'] ?? ''),
            'storyEn'          => (string) ($row['story_en'] ?? ''),
            'phone'            => $showPhone ? (string) $row['phone'] : '',
            'lineId'           => $showLine ? (string) ($row['line_id'] ?? '') : '',
            'email'            => (string) ($row['email'] ?? ''),
            'showPhone'        => $showPhone,
            'showLine'         => $showLine,
            'showExactAddress' => $showExactAddress,
            'verified'         => $row['approval_status'] === 'approved',
            'logo'             => (string) ($row['logo_path'] ?: 'assets/images/producer-logo.svg'),
            'cover'            => (string) ($row['cover_path'] ?: 'assets/images/prod-fabric.jpg'),
            'lat'              => $row['latitude'] !== null ? (float) $row['latitude'] : null,
            'lng'              => $row['longitude'] !== null ? (float) $row['longitude'] : null,
        ];
    }

    return $result;
}

/**
 * ดึงรายการกลุ่มผู้ผลิตที่รออนุมัติ (Read-only สำหรับหน้าคิว A02/A03)
 */
function fetch_pending_producers(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT id, name_th, district, phone, email,
                verification_doc_name, verification_doc_path, created_at
         FROM producers
         WHERE approval_status = :status
         ORDER BY created_at DESC, id DESC'
    );
    $stmt->execute([':status' => 'pending']);

    $rows = $stmt->fetchAll();
    $result = [];
    foreach ($rows as $row) {
        $result[] = [
            'id'           => (string) $row['id'],
            'nameTh'       => (string) $row['name_th'],
            'district'     => (string) $row['district'],
            'phone'        => (string) $row['phone'],
            'email'        => (string) ($row['email'] ?? ''),
            'docName'      => (string) ($row['verification_doc_name'] ?? 'เอกสารยืนยันกลุ่ม'),
            'submittedAgo' => substr((string) $row['created_at'], 0, 10),
            'previewImg'   => (string) ($row['verification_doc_path'] ?: 'assets/images/prod-fabric.jpg'),
        ];
    }

    return $result;
}

/**
 * ดึงข้อมูลสินค้าพร้อมรูปภาพและมาตรฐานรับรองจากฐานข้อมูลจริง
 */
function fetch_products_with_relations(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT p.id, p.producer_id, c.slug AS category_slug, p.slug,
                p.name_th, p.name_en, p.price, p.original_price, p.size_weight,
                p.story_th, p.story_en, p.ingredients_th, p.storage_th,
                p.stock_status, p.preorder_days, p.approval_status,
                p.is_hidden, p.is_best_seller, p.reject_reason,
                p.view_count, p.contact_count, p.created_at
         FROM products p
         INNER JOIN categories c ON p.category_id = c.id
         ORDER BY p.created_at DESC, p.id DESC'
    );
    $stmt->execute();
    $productRows = $stmt->fetchAll();

    // ดึงรูปภาพทั้งหมดตามลำดับหน้าปกและ sort_order
    $imgStmt = $pdo->prepare(
        'SELECT product_id, image_path, alt_text_th
         FROM product_images
         ORDER BY is_cover DESC, sort_order ASC, id ASC'
    );
    $imgStmt->execute();
    $imagesByProduct = [];
    foreach ($imgStmt->fetchAll() as $imgRow) {
        $pid = (string) $imgRow['product_id'];
        $imagesByProduct[$pid][] = [
            'src' => (string) $imgRow['image_path'],
            'alt' => (string) $imgRow['alt_text_th'],
        ];
    }

    // ดึงมาตรฐานรับรองของแต่ละสินค้า
    $stdStmt = $pdo->prepare(
        'SELECT ps.product_id, s.name_th
         FROM product_standards ps
         INNER JOIN standards s ON ps.standard_id = s.id
         WHERE s.is_visible = :is_visible
         ORDER BY s.id ASC'
    );
    $stdStmt->execute([':is_visible' => 1]);
    $standardsByProduct = [];
    foreach ($stdStmt->fetchAll() as $stdRow) {
        $pid = (string) $stdRow['product_id'];
        $standardsByProduct[$pid][] = (string) $stdRow['name_th'];
    }

    $result = [];
    foreach ($productRows as $row) {
        $pid = (string) $row['id'];
        $images = $imagesByProduct[$pid] ?? [
            [
                'src' => 'assets/images/prod-fabric.jpg',
                'alt' => (string) $row['name_th'],
            ],
        ];

        $result[] = [
            'id'             => $pid,
            'producerId'     => (string) $row['producer_id'],
            'slug'           => (string) ($row['slug'] ?? ''),
            'nameTh'         => (string) $row['name_th'],
            'nameEn'         => (string) ($row['name_en'] ?? ''),
            'category'       => (string) $row['category_slug'],
            'price'          => (float) $row['price'],
            'originalPrice'  => $row['original_price'] !== null ? (float) $row['original_price'] : null,
            'isBestSeller'   => (bool) $row['is_best_seller'],
            'isHidden'       => (bool) $row['is_hidden'],
            'sizeWeight'     => (string) ($row['size_weight'] ?? ''),
            'status'         => (string) $row['stock_status'],
            'preorderDays'   => (string) ($row['preorder_days'] ?? ''),
            'approvalStatus' => (string) $row['approval_status'],
            'rejectReason'   => (string) ($row['reject_reason'] ?? ''),
            'standards'      => $standardsByProduct[$pid] ?? [],
            'images'         => $images,
            'storyTh'        => (string) ($row['story_th'] ?? ''),
            'storyEn'        => (string) ($row['story_en'] ?? ''),
            'ingredientsTh'  => (string) ($row['ingredients_th'] ?? ''),
            'storageTh'      => (string) ($row['storage_th'] ?? ''),
            'views'          => (int) $row['view_count'],
            'contacts'       => (int) $row['contact_count'],
            'createdAt'      => substr((string) $row['created_at'], 0, 10),
        ];
    }

    return $result;
}

/**
 * ดึงข้อความสอบถามสั่งซื้อจากตาราง inquiries
 */
function fetch_inquiries(PDO $pdo): array
{
    $stmt = $pdo->prepare(
        'SELECT i.id, i.product_id, p.producer_id, p.name_th AS product_name_th,
                i.buyer_name, i.buyer_contact, i.quantity, i.target_date,
                i.message, i.status, i.created_at
         FROM inquiries i
         INNER JOIN products p ON i.product_id = p.id
         ORDER BY i.created_at DESC, i.id DESC'
    );
    $stmt->execute();

    $rows = $stmt->fetchAll();
    $result = [];
    foreach ($rows as $row) {
        $result[] = [
            'id'          => (string) $row['id'],
            'producerId'  => (string) $row['producer_id'],
            'productId'   => (string) $row['product_id'],
            'productName' => (string) $row['product_name_th'],
            'buyerName'   => (string) $row['buyer_name'],
            'contact'     => (string) $row['buyer_contact'],
            'qty'         => (int) $row['quantity'],
            'targetDate'  => (string) ($row['target_date'] ?? ''),
            'message'     => (string) ($row['message'] ?? ''),
            'status'      => (string) $row['status'],
            'createdAt'   => substr((string) $row['created_at'], 0, 16),
        ];
    }

    return $result;
}

/**
 * ดึงรายงานเนื้อหาไม่เหมาะสม (Read-only สำหรับหน้า A04)
 */
function fetch_reports(PDO $pdo): array
{
    $reasonMap = [
        'inaccurate_info'          => 'ข้อมูลไม่ตรงความจริง',
        'inappropriate_or_copyright' => 'ภาพไม่เหมาะสม/ละเมิดลิขสิทธิ์',
        'other'                    => 'อื่น ๆ',
    ];

    $stmt = $pdo->prepare(
        'SELECT r.id, r.product_id, p.name_th AS product_name_th,
                r.reason, r.detail, r.status, r.created_at
         FROM content_reports r
         INNER JOIN products p ON r.product_id = p.id
         ORDER BY r.created_at DESC, r.id DESC'
    );
    $stmt->execute();

    $result = [];
    foreach ($stmt->fetchAll() as $row) {
        $reasonCode = (string) $row['reason'];
        $result[] = [
            'id'          => (string) $row['id'],
            'productId'   => (string) $row['product_id'],
            'productName' => (string) $row['product_name_th'],
            'reason'      => $reasonMap[$reasonCode] ?? $reasonCode,
            'detail'      => (string) ($row['detail'] ?? ''),
            'reportedAt'  => substr((string) $row['created_at'], 0, 10),
            'status'      => (string) $row['status'],
        ];
    }

    return $result;
}

/**
 * ดึงสถิติรายวันสำหรับผู้ผลิต (Read-only สำหรับหน้า P08)
 */
function fetch_producer_stats(PDO $pdo, int $producerId = 1): array
{
    $stmt = $pdo->prepare(
        'SELECT s.stat_date, SUM(s.view_count) AS total_views
         FROM product_daily_stats s
         INNER JOIN products p ON s.product_id = p.id
         WHERE p.producer_id = :producer_id
         GROUP BY s.stat_date
         ORDER BY s.stat_date ASC
         LIMIT 7'
    );
    $stmt->execute([':producer_id' => $producerId]);

    $weekly = [];
    foreach ($stmt->fetchAll() as $row) {
        $weekly[] = [
            'label' => substr((string) $row['stat_date'], 5),
            'views' => (int) $row['total_views'],
        ];
    }

    return [
        'weekly'  => $weekly,
        'monthly' => [],
    ];
}

/**
 * รวมข้อมูลแค็ตตาล็อกทั้งหมดจากฐานข้อมูลเพื่อส่งให้หน้าแสดงผล
 */
function fetch_full_catalog_payload(PDO $pdo): array
{
    $producers = fetch_approved_producers($pdo);
    $firstProducerId = isset($producers[0]['id']) ? (int) $producers[0]['id'] : 1;

    return [
        'CATEGORIES'        => fetch_visible_categories($pdo),
        'STANDARDS'         => fetch_visible_standards($pdo),
        'DISTRICTS'         => fetch_districts($pdo),
        'PRODUCERS'         => $producers,
        'PRODUCTS'          => fetch_products_with_relations($pdo),
        'INQUIRIES'         => fetch_inquiries($pdo),
        'PENDING_PRODUCERS' => fetch_pending_producers($pdo),
        'REPORTS'           => fetch_reports($pdo),
        'PRODUCER_STATS'    => fetch_producer_stats($pdo, $firstProducerId),
    ];
}

/**
 * ค้นหาสินค้าที่อนุมัติและเผยแพร่อยู่ด้วย ID (หรือ legacy id เช่น p1 หรือ slug) ด้วย Prepared Statement
 */
function find_approved_product_by_identifier(PDO $pdo, string $identifier): ?array
{
    $trimmed = trim($identifier);
    if ($trimmed === '') {
        return null;
    }

    $numericId = null;
    if (ctype_digit($trimmed)) {
        $numericId = (int) $trimmed;
    } elseif (preg_match('/^p(\d+)$/i', $trimmed, $matches) === 1) {
        $numericId = (int) $matches[1];
    }

    $baseSql = "SELECT
                    p.id,
                    p.producer_id,
                    p.slug,
                    p.name_th,
                    p.name_en,
                    p.price,
                    p.stock_status,
                    pr.name_th AS producer_th,
                    COALESCE(
                        (SELECT pi.image_path
                         FROM product_images pi
                         WHERE pi.product_id = p.id
                         ORDER BY pi.is_cover DESC, pi.sort_order ASC, pi.id ASC
                         LIMIT 1),
                        'assets/images/prod-fabric.jpg'
                    ) AS image_path
                FROM products p
                INNER JOIN producers pr ON p.producer_id = pr.id
                WHERE p.approval_status = :prod_status
                  AND p.is_hidden = :is_hidden
                  AND pr.approval_status = :pr_status";

    if ($numericId !== null) {
        $stmt = $pdo->prepare($baseSql . ' AND p.id = :id LIMIT 1');
        $stmt->bindValue(':prod_status', 'approved', PDO::PARAM_STR);
        $stmt->bindValue(':is_hidden', 0, PDO::PARAM_INT);
        $stmt->bindValue(':pr_status', 'approved', PDO::PARAM_STR);
        $stmt->bindValue(':id', $numericId, PDO::PARAM_INT);
    } else {
        $stmt = $pdo->prepare($baseSql . ' AND p.slug = :slug LIMIT 1');
        $stmt->bindValue(':prod_status', 'approved', PDO::PARAM_STR);
        $stmt->bindValue(':is_hidden', 0, PDO::PARAM_INT);
        $stmt->bindValue(':pr_status', 'approved', PDO::PARAM_STR);
        $stmt->bindValue(':slug', $trimmed, PDO::PARAM_STR);
    }

    $stmt->execute();
    $row = $stmt->fetch();
    if ($row === false) {
        return null;
    }

    return [
        'id'          => (string) $row['id'],
        'dbId'        => (int) $row['id'],
        'producerId'  => (string) $row['producer_id'],
        'slug'        => (string) ($row['slug'] ?? ''),
        'nameTh'      => (string) $row['name_th'],
        'nameEn'      => (string) ($row['name_en'] ?? ''),
        'price'       => (float) $row['price'],
        'stockStatus' => (string) $row['stock_status'],
        'producerTh'  => (string) $row['producer_th'],
        'image'       => (string) $row['image_path'],
    ];
}

/**
 * ดึงสินค้าที่พร้อมจำหน่ายรายการแรกเป็นค่าเริ่มต้นสำหรับหน้า GET ฟอร์ม
 */
function find_default_approved_product(PDO $pdo): ?array
{
    $stmt = $pdo->prepare(
        "SELECT
            p.id,
            p.producer_id,
            p.slug,
            p.name_th,
            p.name_en,
            p.price,
            p.stock_status,
            pr.name_th AS producer_th,
            COALESCE(
                (SELECT pi.image_path
                 FROM product_images pi
                 WHERE pi.product_id = p.id
                 ORDER BY pi.is_cover DESC, pi.sort_order ASC, pi.id ASC
                 LIMIT 1),
                'assets/images/prod-fabric.jpg'
            ) AS image_path
         FROM products p
         INNER JOIN producers pr ON p.producer_id = pr.id
         WHERE p.approval_status = :prod_status
           AND p.is_hidden = :is_hidden
           AND pr.approval_status = :pr_status
         ORDER BY p.is_best_seller DESC, p.id ASC
         LIMIT 1"
    );
    $stmt->execute([
        ':prod_status' => 'approved',
        ':is_hidden'   => 0,
        ':pr_status'   => 'approved',
    ]);

    $row = $stmt->fetch();
    if ($row === false) {
        return null;
    }

    return [
        'id'          => (string) $row['id'],
        'dbId'        => (int) $row['id'],
        'producerId'  => (string) $row['producer_id'],
        'slug'        => (string) ($row['slug'] ?? ''),
        'nameTh'      => (string) $row['name_th'],
        'nameEn'      => (string) ($row['name_en'] ?? ''),
        'price'       => (float) $row['price'],
        'stockStatus' => (string) $row['stock_status'],
        'producerTh'  => (string) $row['producer_th'],
        'image'       => (string) $row['image_path'],
    ];
}

/**
 * บันทึกข้อความสอบถามสั่งซื้อลงตาราง inquiries ด้วย Prepared Statement
 *
 * @return array{id: int, created_at: string}
 */
function insert_inquiry(PDO $pdo, array $data): array
{
    $stmt = $pdo->prepare(
        'INSERT INTO inquiries
            (product_id, buyer_name, buyer_contact, quantity, target_date, message, status, pdpa_accepted_at)
         VALUES
            (:product_id, :buyer_name, :buyer_contact, :quantity, :target_date, :message, :status, NOW())'
    );

    $stmt->bindValue(':product_id', (int) $data['productDbId'], PDO::PARAM_INT);
    $stmt->bindValue(':buyer_name', (string) $data['buyerName'], PDO::PARAM_STR);
    $stmt->bindValue(':buyer_contact', (string) $data['contact'], PDO::PARAM_STR);
    $stmt->bindValue(':quantity', (int) $data['qty'], PDO::PARAM_INT);

    if ($data['targetDate'] === '') {
        $stmt->bindValue(':target_date', null, PDO::PARAM_NULL);
    } else {
        $stmt->bindValue(':target_date', (string) $data['targetDate'], PDO::PARAM_STR);
    }

    if ($data['message'] === '') {
        $stmt->bindValue(':message', null, PDO::PARAM_NULL);
    } else {
        $stmt->bindValue(':message', (string) $data['message'], PDO::PARAM_STR);
    }

    $stmt->bindValue(':status', 'unread', PDO::PARAM_STR);
    $stmt->execute();

    $insertedId = (int) $pdo->lastInsertId();

    $fetchStmt = $pdo->prepare('SELECT id, created_at FROM inquiries WHERE id = :id LIMIT 1');
    $fetchStmt->bindValue(':id', $insertedId, PDO::PARAM_INT);
    $fetchStmt->execute();
    $savedRow = $fetchStmt->fetch();

    return [
        'id'         => $insertedId,
        'created_at' => $savedRow !== false ? (string) $savedRow['created_at'] : date('Y-m-d H:i:s'),
    ];
}
