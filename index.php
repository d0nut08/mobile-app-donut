<?php
/**
 * หน้าหลักของระบบแค็ตตาล็อกสินค้าชุมชน (Vanilla PHP + PDO + MySQL/MariaDB)
 * - รักษา UI เดิมและโครงสร้าง Mobile-first จาก index.html
 * - ดึงข้อมูลรายการสินค้า หมวดหมู่ มาตรฐาน ผู้ผลิต และข้อความสอบถามจากฐานข้อมูลจริง
 */

declare(strict_types=1);

require_once __DIR__ . '/includes/products-data.php';

header('Content-Type: text/html; charset=UTF-8');

$dbConnected   = false;
$dbError       = '';
$catalogJson   = 'null';
$totalProducts = 0;

try {
    $pdo           = get_db_connection();
    $payload       = fetch_full_catalog_payload($pdo);
    $dbConnected   = true;
    $totalProducts = count(array_filter(
        $payload['PRODUCTS'],
        static fn(array $p): bool => $p['approvalStatus'] === 'approved' && empty($p['isHidden'])
    ));
    $encoded = json_encode(
        $payload,
        JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE
    );
    if ($encoded !== false) {
        $catalogJson = $encoded;
    }
} catch (Throwable $e) {
    $dbError = $e->getMessage();
}

$toolbarLabel = $dbConnected
    ? 'เชื่อมต่อฐานข้อมูล MySQL แล้ว (PDO) • สินค้าพร้อมขาย ' . $totalProducts . ' รายการ'
    : 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้ (กำลังใช้โหมดสำรอง)';
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="ชุมชนของเรา — ของดีชุมชน ส่งตรงจากท้องถิ่น รวมอาหารแปรรูป ผลผลิตเกษตร งานหัตถกรรม และผ้าทอ พร้อมติดต่อผู้ผลิตโดยตรง">
  <title>ชุมชนของเรา — ของดีชุมชน ส่งตรงจากท้องถิ่น</title>

  <!-- Google Fonts: Prompt, Sarabun & Kanit -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Kanit:wght@400;500;600;700&family=Prompt:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">

  <!-- Modular CSS (Mobile-first) -->
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/base.css">
  <link rel="stylesheet" href="assets/css/components.css">
  <link rel="stylesheet" href="assets/css/screens.css">
</head>
<body>
  <a href="#main-content" class="skip-link">ข้ามไปยังเนื้อหาหลัก</a>

  <!-- Demo / Role Switcher & 5-Screen Preview Bar -->
  <aside class="demo-toolbar" aria-label="แถบสถานะการเชื่อมต่อฐานข้อมูลและมุมมอง">
    <div class="container demo-toolbar__inner">
      <div class="demo-toolbar__badge">
        <span class="demo-pill" id="demo-mode-label"><?= h($toolbarLabel) ?></span>
      </div>
      <div class="role-switcher" role="group" aria-label="สลับบทบาทผู้ใช้งานและมุมมอง">
        <button type="button" class="role-btn is-active" data-role="buyer" id="role-btn-buyer">
          ผู้ซื้อ (5 หน้าจอ)
        </button>
        <button type="button" class="role-btn role-btn--showcase" data-role="showcase" id="role-btn-showcase">
          ดูชุด 5 หน้าจอ
        </button>
        <button type="button" class="role-btn" data-role="producer" id="role-btn-producer">
          ผู้ผลิต
        </button>
        <button type="button" class="role-btn" data-role="admin" id="role-btn-admin">
          Admin
        </button>
      </div>
    </div>
  </aside>

  <?php if ($dbError !== ''): ?>
    <div class="container" style="margin-top:12px;">
      <div class="card card--danger" role="alert">
        <strong>แจ้งเตือนการเชื่อมต่อฐานข้อมูล:</strong> <?= h($dbError) ?>
      </div>
    </div>
  <?php endif; ?>

  <!-- Top Header -->
  <header class="app-header" id="app-header">
    <div class="container app-header__inner" id="header-content">
      <!-- Rendered dynamically by app.js -->
    </div>
  </header>

  <!-- Desktop Navigation Bar (Visible >= 768px) -->
  <nav class="desktop-nav" id="desktop-nav" aria-label="เมนูหลักเดสก์ท็อป">
    <div class="container desktop-nav__inner" id="desktop-nav-content">
      <!-- Rendered dynamically by app.js -->
    </div>
  </nav>

  <!-- Main Content Viewport -->
  <main id="main-content" class="app-main" tabindex="-1">
    <div class="container" id="screen-root">
      <!-- Active screen renders here -->
    </div>
  </main>

  <!-- Sticky Action Bar (Product Details Contact Bar) -->
  <div id="sticky-action-root" class="sticky-action-root" hidden></div>

  <!-- Mobile Bottom Navigation (< 768px) -->
  <nav class="bottom-nav" id="bottom-nav" aria-label="เมนูนำทางหลัก">
    <!-- Rendered dynamically by app.js -->
  </nav>

  <!-- Bottom Sheet / Modal Overlay -->
  <div class="modal-backdrop" id="modal-backdrop" hidden>
    <div class="modal-sheet" id="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-sheet__header">
        <h2 class="modal-sheet__title" id="modal-title">หัวข้อ</h2>
        <button type="button" class="icon-btn" id="modal-close-btn" aria-label="ปิดหน้าต่าง">✕</button>
      </div>
      <div class="modal-sheet__body" id="modal-body"></div>
      <div class="modal-sheet__footer" id="modal-footer" hidden></div>
    </div>
  </div>

  <!-- Toast Notification Region -->
  <div class="toast-region" id="toast-region" aria-live="polite" aria-atomic="true"></div>

  <!-- Live Database Payload (PDO) -->
  <script>
    window.__DB_CATALOG__ = <?= $catalogJson ?>;
    window.__DB_CONNECTED__ = <?= $dbConnected ? 'true' : 'false' ?>;
  </script>

  <!-- Modular Vanilla JS -->
  <script defer src="assets/js/mock-data.js"></script>
  <script defer src="assets/js/state.js"></script>
  <script defer src="assets/js/validation.js"></script>
  <script defer src="assets/js/ui.js"></script>
  <script defer src="assets/js/views-buyer.js"></script>
  <script defer src="assets/js/views-producer.js"></script>
  <script defer src="assets/js/views-admin.js"></script>
  <script defer src="assets/js/app.js"></script>
</body>
</html>
