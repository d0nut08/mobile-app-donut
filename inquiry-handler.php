<?php
/**
 * PHP Form Handler สำหรับรับ ตรวจสอบ และบันทึกข้อมูลจากฟอร์มสอบถามสั่งซื้อสินค้า (#b05)
 * - ใช้ Vanilla PHP + PDO + Prepared Statements
 * - เชื่อมต่อ MySQL/MariaDB (community_catalog.inquiries)
 * - ตรวจสอบความถูกต้องฝั่ง Server และป้องกัน XSS ด้วย htmlspecialchars()
 */

declare(strict_types=1);

require_once __DIR__ . '/includes/products-data.php';

header('Content-Type: text/html; charset=UTF-8');

$isPost       = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
$errors       = [];
$submitted    = false;
$dbError      = '';
$savedRecord  = null;
$selectedProd = null;
$requestedId  = sanitize_text_input((string) ($_GET['id'] ?? $_POST['productId'] ?? ''));

$formData = [
    'productId'   => '',
    'productDbId' => 0,
    'buyerName'   => '',
    'contact'     => '',
    'qty'         => 2,
    'targetDate'  => '',
    'message'     => '',
    'pdpa'        => false,
];

try {
    $pdo = get_db_connection();

    if ($isPost) {
        $result       = validate_inquiry_form($_POST, $pdo);
        $errors       = $result['errors'];
        $formData     = $result['data'];
        $selectedProd = $result['product'];

        if (empty($errors) && $selectedProd !== null) {
            $savedRecord = insert_inquiry($pdo, $formData);
            $submitted   = true;
        }
    } else {
        $selectedProd = $requestedId !== ''
            ? find_approved_product_by_identifier($pdo, $requestedId)
            : find_default_approved_product($pdo);

        if ($selectedProd === null && $requestedId !== '') {
            $errors['productId'] = 'ไม่พบสินค้าที่เลือก หรือสินค้ายังไม่เปิดจำหน่ายในขณะนี้';
            $selectedProd        = find_default_approved_product($pdo);
        }

        if ($selectedProd !== null) {
            $formData['productId']   = $selectedProd['id'];
            $formData['productDbId'] = (int) $selectedProd['dbId'];
        } else {
            $errors['productId'] = 'ยังไม่มีสินค้าที่เปิดจำหน่ายในระบบ';
        }
    }
} catch (Throwable $e) {
    $dbError            = $e->getMessage();
    $errors['database'] = $dbError;
}

$unitPrice      = $selectedProd !== null ? (float) $selectedProd['price'] : 0.0;
$estimatedTotal = $unitPrice * (int) $formData['qty'];
$receivedAt     = $savedRecord !== null
    ? date('d/m/Y H:i:s', strtotime($savedRecord['created_at']))
    : date('d/m/Y H:i:s');
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= $submitted ? 'ส่งข้อความแล้ว' : 'สอบถามสั่งซื้อสินค้า' ?> — ชุมชนของเรา</title>

  <!-- Google Fonts & CSS ชุดเดียวกับ index.php เพื่อรักษา UI เดิม -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Kanit:wght@400;500;600;700&family=Prompt:wght@400;500;600;700&family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/base.css">
  <link rel="stylesheet" href="assets/css/components.css">
  <link rel="stylesheet" href="assets/css/screens.css">
</head>
<body>
  <a href="#main-content" class="skip-link">ข้ามไปยังเนื้อหาหลัก</a>

  <aside class="demo-toolbar" aria-label="แถบสถานะการบันทึกข้อมูล PHP">
    <div class="container demo-toolbar__inner">
      <div class="demo-toolbar__badge">
        <span class="demo-pill">
          <?= $submitted
              ? 'บันทึกข้อมูลลงฐานข้อมูล MySQL สำเร็จแล้ว (PDO)'
              : ($dbError !== '' ? 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ' : 'เชื่อมต่อฐานข้อมูล MySQL แล้ว (PDO)') ?>
        </span>
      </div>
      <div class="role-switcher">
        <a href="index.php#b01" class="role-btn">กลับหน้าแรก</a>
        <?php if ($selectedProd !== null): ?>
          <a href="index.php#b05?id=<?= h(urlencode($selectedProd['id'])) ?>" class="role-btn is-active">หน้าฟอร์มหลัก</a>
        <?php endif; ?>
      </div>
    </div>
  </aside>

  <header class="app-header">
    <div class="container app-header__inner">
      <a href="index.php#b01" class="brand-logo">
        <span class="brand-logo__mark" aria-hidden="true">
          <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
        </span>
        <span class="brand-logo__text">
          <span>ชุมชนของเรา</span>
          <span class="brand-logo__sub">ของดีชุมชน ส่งตรงจากท้องถิ่น</span>
        </span>
      </a>
    </div>
  </header>

  <main id="main-content" class="app-main" tabindex="-1">
    <div class="container">
      <div class="buyer-shell">

        <?php if ($submitted && $selectedProd !== null && $savedRecord !== null): ?>
          <!-- กรณีบันทึกข้อมูลลงฐานข้อมูลสำเร็จ -->
          <section class="success-hero" aria-labelledby="success-title">
            <div class="success-pill">ส่งสำเร็จ • บันทึกอ้างอิง #<?= (int) $savedRecord['id'] ?></div>
            <div class="success-check-circle" aria-hidden="true">
              <svg class="ui-icon ui-icon--xl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <h1 class="page-title" id="success-title" style="margin-bottom:6px; font-size:1.5rem;">ส่งข้อความแล้ว</h1>
            <p class="text-sm text-muted" style="margin:0; max-width:360px; margin-inline:auto; line-height:1.6;">
              ระบบได้บันทึกข้อความสอบถามของคุณ <strong><?= h($formData['buyerName']) ?></strong>
              ลงฐานข้อมูลเรียบร้อยแล้ว ผู้ผลิตจะติดต่อกลับทาง <strong><?= h($formData['contact']) ?></strong> โดยเร็วที่สุด
            </p>

            <div class="success-summary-card">
              <div style="font-weight:700; font-size:0.9rem; margin-bottom:10px; color:var(--color-primary-text);">
                สรุปรายการสอบถาม (รหัสอ้างอิง #<?= (int) $savedRecord['id'] ?>)
              </div>

              <div style="display:flex; gap:12px; align-items:center; padding-bottom:10px; border-bottom:1px solid var(--color-border);">
                <img src="<?= h($selectedProd['image']) ?>" alt="<?= h($selectedProd['nameTh']) ?>" style="width:56px; height:56px; border-radius:12px; object-fit:cover;">
                <div style="min-width:0;">
                  <div style="font-weight:700; font-size:0.9rem;"><?= h($selectedProd['nameTh']) ?></div>
                  <div style="color:var(--color-primary-text); font-weight:700; font-size:0.9rem;">
                    ฿<?= number_format($unitPrice) ?> / ชิ้น
                  </div>
                </div>
              </div>

              <div class="success-summary-row">
                <span class="text-muted">ชื่อผู้ซื้อ</span>
                <strong><?= h($formData['buyerName']) ?></strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">เบอร์โทร / LINE ID</span>
                <strong><?= h($formData['contact']) ?></strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">จำนวน</span>
                <strong><?= (int) $formData['qty'] ?> ชิ้น (รวมประมาณ ฿<?= number_format($estimatedTotal) ?>)</strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">กลุ่มผู้ผลิต</span>
                <strong style="text-align:right;"><?= h($selectedProd['producerTh']) ?></strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">วันที่ต้องการรับสินค้า</span>
                <strong><?= $formData['targetDate'] !== '' ? h($formData['targetDate']) : 'ไม่ระบุ' ?></strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">ข้อความถึงผู้ผลิต</span>
                <strong style="text-align:right; max-width:65%; word-break:break-word;">
                  <?= $formData['message'] !== '' ? nl2br(h($formData['message'])) : 'ไม่มีข้อความเพิ่มเติม' ?>
                </strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">ยินยอม PDPA</span>
                <strong>ยินยอมแล้ว</strong>
              </div>
              <div class="success-summary-row">
                <span class="text-muted">เวลาที่บันทึกข้อมูล</span>
                <strong><?= h($receivedAt) ?></strong>
              </div>
            </div>

            <div class="grid-2" style="margin-top:20px;">
              <a href="index.php#b04?id=<?= h(urlencode($selectedProd['id'])) ?>" class="btn btn-secondary btn-block">
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                กลับหน้าสินค้า
              </a>
              <a href="index.php#b01" class="btn btn-primary btn-block">
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
                เสร็จสิ้น
              </a>
            </div>
          </section>

        <?php else: ?>
          <!-- กรณีเปิดหน้าตรง (GET) หรือส่งข้อมูลไม่ผ่านการตรวจสอบ (POST + Errors) -->
          <div class="row-between" style="margin-bottom:12px;">
            <?php if ($selectedProd !== null): ?>
              <a href="index.php#b04?id=<?= h(urlencode($selectedProd['id'])) ?>" class="btn btn-secondary btn-sm">
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                กลับหน้ารายละเอียด
              </a>
            <?php else: ?>
              <a href="index.php#b01" class="btn btn-secondary btn-sm">
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                กลับหน้าแรก
              </a>
            <?php endif; ?>
          </div>

          <h1 class="page-title" style="margin-bottom:4px;">สอบถามสั่งซื้อสินค้า</h1>
          <p class="text-sm text-muted" style="margin:0 0 14px;">ส่งรายละเอียดความต้องการถึงผู้ผลิตโดยตรง</p>

          <?php if (!empty($errors)): ?>
            <div class="card card--danger" role="alert" style="margin-bottom:16px;">
              <strong style="color:var(--color-danger); display:block; margin-bottom:6px;">
                พบข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง:
              </strong>
              <ul style="margin:0; padding-left:20px; font-size:0.875rem; color:var(--color-danger);">
                <?php foreach ($errors as $errorMsg): ?>
                  <li><?= h($errorMsg) ?></li>
                <?php endforeach; ?>
              </ul>
            </div>
          <?php endif; ?>

          <?php if ($selectedProd !== null): ?>
            <div class="selected-product-card">
              <img class="selected-product-card__img" src="<?= h($selectedProd['image']) ?>" alt="<?= h($selectedProd['nameTh']) ?>">
              <div style="min-width:0; flex:1;">
                <div style="font-weight:700; font-size:0.95rem; line-height:1.35;"><?= h($selectedProd['nameTh']) ?></div>
                <div style="color:var(--color-primary-text); font-weight:700; font-size:1.05rem; margin:2px 0;">
                  ฿<?= number_format($unitPrice) ?>
                </div>
                <div class="text-xs text-muted">กลุ่มผู้ผลิต: <?= h($selectedProd['producerTh']) ?></div>
              </div>
            </div>

            <form class="card" id="php-b05-form" action="inquiry-handler.php" method="POST" novalidate>
              <input type="hidden" name="productId" value="<?= h($selectedProd['id']) ?>">
              <input type="hidden" name="qty" id="php-qty-input" value="<?= (int) $formData['qty'] ?>">

              <div class="form-group">
                <label class="form-label" for="php-b05-name">ชื่อผู้ซื้อ <span class="form-required">*</span></label>
                <input
                  class="form-control<?= isset($errors['buyerName']) ? ' is-invalid' : '' ?>"
                  id="php-b05-name"
                  name="buyerName"
                  type="text"
                  required
                  maxlength="100"
                  value="<?= h($formData['buyerName']) ?>"
                  placeholder="เช่น คุณสมชาย ใจดี"
                >
                <?php if (isset($errors['buyerName'])): ?>
                  <div class="form-error"><?= h($errors['buyerName']) ?></div>
                <?php endif; ?>
              </div>

              <div class="form-group">
                <label class="form-label" for="php-b05-contact">เบอร์โทรศัพท์ หรือ LINE ID <span class="form-required">*</span></label>
                <input
                  class="form-control<?= isset($errors['contact']) ? ' is-invalid' : '' ?>"
                  id="php-b05-contact"
                  name="contact"
                  type="text"
                  required
                  maxlength="100"
                  value="<?= h($formData['contact']) ?>"
                  placeholder="เช่น 081-234-5678 หรือ @somchai"
                >
                <span class="form-help">ระบุเบอร์โทรไทย 9–10 หลัก หรือ LINE ID เพื่อให้ผู้ผลิตติดต่อกลับ</span>
                <?php if (isset($errors['contact'])): ?>
                  <div class="form-error"><?= h($errors['contact']) ?></div>
                <?php endif; ?>
              </div>

              <div class="form-group">
                <span class="form-label">จำนวนสินค้าที่ต้องการ</span>
                <div class="row-between">
                  <div class="qty-stepper">
                    <button type="button" class="qty-stepper__btn" id="php-qty-minus" aria-label="ลดจำนวน">−</button>
                    <span class="qty-stepper__val" id="php-qty-val"><?= (int) $formData['qty'] ?></span>
                    <button type="button" class="qty-stepper__btn" id="php-qty-plus" aria-label="เพิ่มจำนวน">+</button>
                  </div>
                  <div class="text-sm text-muted">
                    ประมาณการ: <strong id="php-est-total" style="color:var(--color-primary-text);">฿<?= number_format($estimatedTotal) ?></strong>
                  </div>
                </div>
                <?php if (isset($errors['qty'])): ?>
                  <div class="form-error"><?= h($errors['qty']) ?></div>
                <?php endif; ?>
              </div>

              <div class="form-group">
                <label class="form-label" for="php-b05-date">วันที่ต้องการรับสินค้า</label>
                <input
                  class="form-control<?= isset($errors['targetDate']) ? ' is-invalid' : '' ?>"
                  id="php-b05-date"
                  name="targetDate"
                  type="date"
                  value="<?= h($formData['targetDate']) ?>"
                >
                <?php if (isset($errors['targetDate'])): ?>
                  <div class="form-error"><?= h($errors['targetDate']) ?></div>
                <?php endif; ?>
              </div>

              <div class="form-group">
                <label class="form-label" for="php-b05-msg">ข้อความถึงผู้ผลิต</label>
                <textarea
                  class="form-textarea<?= isset($errors['message']) ? ' is-invalid' : '' ?>"
                  id="php-b05-msg"
                  name="message"
                  maxlength="1000"
                  placeholder="ระบุรายละเอียดเพิ่มเติม เช่น ต้องการห่อของขวัญ หรือสอบถามราคาส่ง"
                ><?= h($formData['message']) ?></textarea>
                <?php if (isset($errors['message'])): ?>
                  <div class="form-error"><?= h($errors['message']) ?></div>
                <?php endif; ?>
              </div>

              <div class="form-group">
                <label class="check-option">
                  <input type="checkbox" name="pdpa" id="php-b05-pdpa" value="1"<?= $formData['pdpa'] ? ' checked' : '' ?>>
                  <span class="text-sm">
                    ยินยอมให้ผู้ผลิตใช้ข้อมูลส่วนบุคคลนี้เพื่อติดต่อกลับตามนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)
                    <span class="form-required">*</span>
                  </span>
                </label>
                <?php if (isset($errors['pdpa'])): ?>
                  <div class="form-error"><?= h($errors['pdpa']) ?></div>
                <?php endif; ?>
              </div>

              <button type="submit" class="btn btn-primary btn-lg btn-block">
                <svg class="ui-icon ui-icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                ส่งข้อความ
              </button>
            </form>

            <script>
              (function () {
                var unitPrice = <?= json_encode($unitPrice) ?>;
                var qtyInput = document.getElementById('php-qty-input');
                var qtyVal = document.getElementById('php-qty-val');
                var estTotal = document.getElementById('php-est-total');
                var qty = parseInt(qtyInput.value, 10) || 1;

                function syncQty() {
                  qtyInput.value = qty;
                  qtyVal.textContent = qty;
                  estTotal.textContent = '฿' + (unitPrice * qty).toLocaleString('th-TH');
                }

                document.getElementById('php-qty-minus').addEventListener('click', function () {
                  if (qty > 1) qty -= 1;
                  syncQty();
                });
                document.getElementById('php-qty-plus').addEventListener('click', function () {
                  if (qty < 9999) qty += 1;
                  syncQty();
                });
              })();
            </script>
          <?php endif; ?>
        <?php endif; ?>

      </div>
    </div>
  </main>
</body>
</html>
