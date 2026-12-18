/* ==========================================================================
   Producer Views (P01 - P10) ตาม Wireframe และ User Flow ฝั่งผู้ผลิต
   ========================================================================== */
window.ProducerViews = (function () {
  const S = window.AppState;
  const D = window.AppData;
  const UI = window.AppUI;
  const V = window.AppValidation;

  function renderStepper(current, total, labels) {
    const dots = [];
    for (let i = 1; i <= total; i++) {
      const cls = i < current ? 'is-done' : (i === current ? 'is-active' : '');
      dots.push('<span class="stepper__dot ' + cls + '" aria-hidden="true"></span>');
    }
    return (
      '<div class="stepper">' +
        '<div><strong>ขั้น ' + current + ' จาก ' + total + '</strong> · ' + UI.escapeHtml(labels[current - 1]) + '</div>' +
        '<div class="stepper__dots">' + dots.join('') + '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     P01: สมัครสมาชิกผู้ผลิต 3 ขั้น (FR-07, NFR-04)
     ------------------------------------------------------------------------ */
  function renderP01(root) {
    const d = S.state.p01Draft;
    const step = S.state.p01Step;

    function paint() {
      const labels = ['ข้อมูลของคุณ', 'เอกสารยืนยันกลุ่ม', 'ความเป็นส่วนตัว (PDPA)'];
      let body = '';

      if (S.state.p01Step === 1) {
        body =
          '<form id="p01-step1" class="card" novalidate>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p01-group">ชื่อกลุ่ม / ร้านค้าชุมชน <span class="form-required">*</span></label>' +
              '<input class="form-control" id="p01-group" name="groupName" type="text" value="' + UI.escapeHtml(d.groupName) + '" placeholder="เช่น กลุ่มแม่บ้านทอผ้าบ้านดอน">' +
              '<div class="form-error" data-error-for="groupName" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p01-phone">เบอร์โทรศัพท์ <span class="form-required">*</span></label>' +
              '<input class="form-control" id="p01-phone" name="phone" type="tel" value="' + UI.escapeHtml(d.phone) + '" placeholder="เช่น 0812345678">' +
              '<div class="form-error" data-error-for="phone" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p01-email">อีเมล (ถ้ามี)</label>' +
              '<input class="form-control" id="p01-email" name="email" type="email" value="' + UI.escapeHtml(d.email) + '" placeholder="name@example.com">' +
              '<div class="form-error" data-error-for="email" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p01-pass">ตั้งรหัสผ่าน <span class="form-required">*</span></label>' +
              '<div class="row-between">' +
                '<input class="form-control" id="p01-pass" name="password" type="password" value="' + UI.escapeHtml(d.password) + '" placeholder="อย่างน้อย 6 ตัวอักษร">' +
                '<button type="button" class="icon-btn" id="p01-toggle-pw" aria-label="แสดงหรือซ่อนรหัสผ่าน">👁</button>' +
              '</div>' +
              '<div class="form-error" data-error-for="password" hidden></div>' +
            '</div>' +
            '<button type="submit" class="btn btn-primary btn-block">ถัดไป →</button>' +
          '</form>';
      } else if (S.state.p01Step === 2) {
        body =
          '<form id="p01-step2" class="card" novalidate>' +
            '<div class="form-group">' +
              '<span class="form-label">เอกสารยืนยันกลุ่ม / ทะเบียนวิสาหกิจ <span class="form-required">*</span></span>' +
              '<p class="form-help" style="margin:0 0 8px;">ตัวอย่าง: ทะเบียนวิสาหกิจชุมชน, บัตรสมาชิกกลุ่ม (JPG, PNG หรือ PDF ขนาดไม่เกิน 5 MB)</p>' +
              '<label class="btn btn-secondary btn-block" for="p01-file-input">📁 เลือกไฟล์หรือถ่ายรูปเอกสาร</label>' +
              '<input id="p01-file-input" name="docFile" type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" capture="environment" class="sr-only">' +
              '<div class="form-error" data-error-for="docFile" hidden></div>' +
              (d.docFileName
                ? '<div class="card card--highlight" style="margin-top:10px;">' +
                    '<strong>ไฟล์ที่เลือก:</strong> ' + UI.escapeHtml(d.docFileName) +
                    (d.docPreviewUrl ? '<img src="' + UI.escapeHtml(d.docPreviewUrl) + '" alt="ตัวอย่างเอกสาร" style="margin-top:8px; max-height:160px; border-radius:8px;">' : '') +
                  '</div>'
                : '') +
            '</div>' +
            '<div class="row-between">' +
              '<button type="button" class="btn btn-secondary" id="p01-back2">← ย้อนกลับ</button>' +
              '<button type="submit" class="btn btn-primary" style="flex:1;">ถัดไป →</button>' +
            '</div>' +
          '</form>';
      } else {
        body =
          '<form id="p01-step3" class="card" novalidate>' +
            '<h2 style="margin:0 0 8px; font-size:1.125rem;">ข้อมูลที่จะแสดงให้ผู้ซื้อเห็น (NFR-04)</h2>' +
            '<div class="switch-row"><span>แสดงเบอร์โทรศัพท์</span><input type="checkbox" class="switch-input" id="p01-show-phone" ' + (d.showPhone ? 'checked' : '') + '></div>' +
            '<div class="switch-row"><span>แสดง LINE ID</span><input type="checkbox" class="switch-input" id="p01-show-line" ' + (d.showLine ? 'checked' : '') + '></div>' +
            '<div class="switch-row"><span>แสดงที่อยู่แน่นอน (หากปิดจะแสดงเฉพาะอำเภอ)</span><input type="checkbox" class="switch-input" id="p01-show-addr" ' + (d.showExactAddress ? 'checked' : '') + '></div>' +
            '<div class="form-group" style="margin-top:14px;">' +
              '<label class="check-option">' +
                '<input type="checkbox" name="pdpa" id="p01-pdpa" ' + (d.pdpaAccepted ? 'checked' : '') + '>' +
                '<span>ฉันยอมรับนโยบาย PDPA และข้อกำหนดการใช้งาน <span class="form-required">*</span></span>' +
              '</label>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="p01-read-pdpa" style="align-self:flex-start;">อ่านนโยบาย PDPA</button>' +
              '<div class="form-error" data-error-for="pdpa" hidden></div>' +
            '</div>' +
            '<div class="row-between">' +
              '<button type="button" class="btn btn-secondary" id="p01-back3">← ย้อนกลับ</button>' +
              '<button type="submit" class="btn btn-primary" style="flex:1;">ส่งใบสมัคร (โหมดตัวอย่าง)</button>' +
            '</div>' +
          '</form>';
      }

      root.innerHTML =
        '<div class="row-between" style="margin-bottom:8px;">' +
          '<h1 class="page-title" style="margin:0;">สมัครเป็นผู้ผลิตชุมชน</h1>' +
          '<a href="#p02" class="btn btn-ghost btn-sm">มีบัญชีแล้ว? เข้าสู่ระบบ</a>' +
        '</div>' +
        renderStepper(S.state.p01Step, 3, labels) +
        '<div id="p01-stage">' + body + '</div>';

      if (S.state.p01Step === 1) {
        const f1 = document.getElementById('p01-step1');
        document.getElementById('p01-toggle-pw').addEventListener('click', function () {
          const inp = document.getElementById('p01-pass');
          inp.type = inp.type === 'password' ? 'text' : 'password';
        });
        f1.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(f1);
          let ok = true;
          d.groupName = f1.groupName.value.trim();
          d.phone = f1.phone.value.trim();
          d.email = f1.email.value.trim();
          d.password = f1.password.value;
          if (d.groupName.length < 3) { V.setFieldError(f1, 'groupName', 'กรุณากรอกชื่อกลุ่มอย่างน้อย 3 ตัวอักษร'); ok = false; }
          if (!V.isValidThaiPhone(d.phone)) { V.setFieldError(f1, 'phone', 'กรุณากรอกเบอร์โทรศัพท์ไทย 9–10 หลัก (ขึ้นต้นด้วย 0)'); ok = false; }
          if (!V.isValidEmail(d.email)) { V.setFieldError(f1, 'email', 'รูปแบบอีเมลไม่ถูกต้อง'); ok = false; }
          if (d.password.length < 6) { V.setFieldError(f1, 'password', 'กรุณาตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร'); ok = false; }
          if (!ok) { V.focusFirstInvalid(f1); return; }
          S.state.p01Step = 2;
          paint();
        });
      } else if (S.state.p01Step === 2) {
        const f2 = document.getElementById('p01-step2');
        document.getElementById('p01-file-input').addEventListener('change', function (e) {
          V.clearFormErrors(f2);
          const file = e.target.files[0];
          if (!file) return;
          const err = V.validateFile(file, ['image/jpeg', 'image/png', 'application/pdf'], 5 * 1024 * 1024);
          if (err) {
            V.setFieldError(f2, 'docFile', err);
            return;
          }
          d.docFileName = file.name;
          d.docPreviewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';
          paint();
        });
        document.getElementById('p01-back2').addEventListener('click', function () {
          S.state.p01Step = 1;
          paint();
        });
        f2.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(f2);
          if (!d.docFileName) {
            V.setFieldError(f2, 'docFile', 'กรุณาแนบไฟล์เอกสารยืนยันกลุ่มก่อนดำเนินการต่อ');
            return;
          }
          S.state.p01Step = 3;
          paint();
        });
      } else {
        const f3 = document.getElementById('p01-step3');
        document.getElementById('p01-read-pdpa').addEventListener('click', function () {
          UI.openModal({
            title: 'นโยบาย PDPA สำหรับผู้ผลิต',
            bodyHtml: '<p>ระบบจะเก็บเฉพาะข้อมูลที่จำเป็นสำหรับการยืนยันตัวตนกลุ่มผู้ผลิตและการติดต่อสั่งซื้อ โดยท่านสามารถกำหนดสิทธิ์การแสดงผลเบอร์โทร LINE ID และที่อยู่ละเอียดได้ด้วยตนเอง และสามารถขอลบบัญชีได้ทุกเมื่อในหน้า P10</p>'
          });
        });
        document.getElementById('p01-back3').addEventListener('click', function () {
          S.state.p01Step = 2;
          paint();
        });
        f3.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(f3);
          d.showPhone = document.getElementById('p01-show-phone').checked;
          d.showLine = document.getElementById('p01-show-line').checked;
          d.showExactAddress = document.getElementById('p01-show-addr').checked;
          d.pdpaAccepted = document.getElementById('p01-pdpa').checked;
          if (!d.pdpaAccepted) {
            V.setFieldError(f3, 'pdpa', 'กรุณายอมรับนโยบาย PDPA ก่อนส่งใบสมัคร');
            return;
          }
          document.getElementById('p01-stage').innerHTML =
            '<div class="card stack">' +
              UI.renderDemoAlert(
                'ตรวจสอบใบสมัคร 3 ขั้นครบถ้วนแล้ว (โหมดตัวอย่าง Demo)',
                'ยังไม่มี Backend/Database เชื่อมต่อ จึงไม่มีการสร้างบัญชีหรือบันทึกใบสมัครจริง — สามารถดูตัวอย่างหน้าสถานะอนุมัติ (P03) ต่อได้'
              ) +
              '<a href="#p03" class="btn btn-primary">ดูตัวอย่างหน้าสถานะการอนุมัติ (P03) →</a>' +
            '</div>';
        });
      }
    }
    paint();
  }

  /* ------------------------------------------------------------------------
     P02: เข้าสู่ระบบ / ลืมรหัสผ่าน (เบอร์โทร + รหัสผ่าน ตามที่ยืนยัน)
     ------------------------------------------------------------------------ */
  function renderP02(root) {
    let mode = 'login';
    function paint() {
      root.innerHTML =
        '<h1 class="page-title">' + (mode === 'login' ? 'เข้าสู่ระบบผู้ผลิต' : 'ลืมรหัสผ่าน') + '</h1>' +
        '<div class="tabs">' +
          '<button type="button" class="tab-btn ' + (mode === 'login' ? 'is-active' : '') + '" id="p02-tab-login">เข้าสู่ระบบ</button>' +
          '<button type="button" class="tab-btn ' + (mode === 'forgot' ? 'is-active' : '') + '" id="p02-tab-forgot">ลืมรหัสผ่าน</button>' +
        '</div>' +
        '<div id="p02-stage">' +
          (mode === 'login'
            ? '<form class="card" id="p02-login-form" novalidate>' +
                '<div class="form-group">' +
                  '<label class="form-label" for="p02-phone">เบอร์โทรศัพท์ <span class="form-required">*</span></label>' +
                  '<input class="form-control" id="p02-phone" name="phone" type="tel" value="0812345678" placeholder="0812345678">' +
                  '<div class="form-error" data-error-for="phone" hidden></div>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label class="form-label" for="p02-pass">รหัสผ่าน <span class="form-required">*</span></label>' +
                  '<input class="form-control" id="p02-pass" name="password" type="password" value="demo1234" placeholder="รหัสผ่าน">' +
                  '<div class="form-error" data-error-for="password" hidden></div>' +
                '</div>' +
                '<button type="submit" class="btn btn-primary btn-block">เข้าสู่ระบบ (โหมดตัวอย่าง)</button>' +
                '<p class="text-sm text-muted" style="margin:12px 0 0; text-align:center;">ยังไม่มีบัญชีกลุ่มผู้ผลิต? <a href="#p01">สมัครสมาชิกใหม่</a></p>' +
              '</form>'
            : '<form class="card" id="p02-forgot-form" novalidate>' +
                '<div class="form-group">' +
                  '<label class="form-label" for="p02-fphone">เบอร์โทรศัพท์หรืออีเมลที่ลงทะเบียน <span class="form-required">*</span></label>' +
                  '<input class="form-control" id="p02-fphone" name="target" type="text" placeholder="0812345678 หรือ email@example.com">' +
                  '<div class="form-error" data-error-for="target" hidden></div>' +
                '</div>' +
                '<button type="submit" class="btn btn-primary btn-block">ขอลิงก์/รหัสตั้งค่าใหม่ (โหมดตัวอย่าง)</button>' +
              '</form>') +
        '</div>';

      document.getElementById('p02-tab-login').addEventListener('click', function () { mode = 'login'; paint(); });
      document.getElementById('p02-tab-forgot').addEventListener('click', function () { mode = 'forgot'; paint(); });

      if (mode === 'login') {
        const form = document.getElementById('p02-login-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(form);
          let ok = true;
          if (!V.isValidThaiPhone(form.phone.value)) { V.setFieldError(form, 'phone', 'กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง'); ok = false; }
          if (form.password.value.length < 6) { V.setFieldError(form, 'password', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); ok = false; }
          if (!ok) return;
          document.getElementById('p02-stage').innerHTML =
            '<div class="card stack">' +
              UI.renderDemoAlert('ตรวจสอบรูปแบบข้อมูลเข้าสู่ระบบผ่านแล้ว (Demo)', 'ระบบนี้ยังไม่มี Backend จึงไม่ได้ตรวจสอบรหัสผ่านกับฐานข้อมูลจริง คุณสามารถทดลองใช้งานแดชบอร์ดผู้ผลิตได้ทันที') +
              '<a href="#p04" class="btn btn-primary">ไปหน้าหลักผู้ผลิต (P04) →</a>' +
            '</div>';
        });
      } else {
        const fform = document.getElementById('p02-forgot-form');
        fform.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(fform);
          const v = fform.target.value.trim();
          if (!V.isValidThaiPhone(v) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
            V.setFieldError(fform, 'target', 'กรุณากรอกเบอร์โทรศัพท์ไทยหรืออีเมลที่ถูกต้อง');
            return;
          }
          document.getElementById('p02-stage').innerHTML =
            UI.renderDemoAlert('ตรวจสอบข้อมูลคำขอรีเซ็ตรหัสผ่านแล้ว (Demo)', 'ยังไม่มีระบบส่ง OTP/อีเมลจริงเนื่องจากไม่มี Backend');
        });
      }
    }
    paint();
  }

  /* ------------------------------------------------------------------------
     P03: สถานะการอนุมัติผู้ผลิต (FR-07, 08)
     ------------------------------------------------------------------------ */
  function renderP03(root) {
    const st = S.state.producerApprovalPreview;
    root.innerHTML =
      '<h1 class="page-title">สถานะใบสมัครผู้ผลิต</h1>' +
      '<div class="card" style="margin-bottom:14px;">' +
        '<div class="text-sm text-muted" style="margin-bottom:8px;">สลับดูตัวอย่างสถานะการอนุมัติ 3 แบบ:</div>' +
        '<div class="row-wrap">' +
          '<button type="button" class="btn btn-sm ' + (st === 'pending' ? 'btn-primary' : 'btn-secondary') + '" data-p03-st="pending">⏳ รอตรวจสอบ</button>' +
          '<button type="button" class="btn btn-sm ' + (st === 'rejected' ? 'btn-primary' : 'btn-secondary') + '" data-p03-st="rejected">❌ ไม่ผ่าน</button>' +
          '<button type="button" class="btn btn-sm ' + (st === 'approved' ? 'btn-primary' : 'btn-secondary') + '" data-p03-st="approved">✅ ผ่านแล้ว</button>' +
        '</div>' +
      '</div>' +

      (st === 'pending'
        ? '<div class="card card--warning stack">' +
            '<h2 style="margin:0;">⏳ รอเจ้าหน้าที่ตรวจสอบเอกสาร</h2>' +
            '<p style="margin:0;">ระยะเวลาพิจารณาโดยปกติ 1–3 วันทำการ เจ้าหน้าที่จะแจ้งผลเมื่อตรวจสอบเรียบร้อย</p>' +
          '</div>'
        : st === 'rejected'
          ? '<div class="card card--danger stack">' +
              '<h2 style="margin:0;">❌ ใบสมัครไม่ผ่านการอนุมัติ</h2>' +
              '<p style="margin:0;"><strong>เหตุผลจากเจ้าหน้าที่:</strong> เอกสารทะเบียนวิสาหกิจไม่ชัดเจน กรุณาถ่ายภาพใหม่ให้เห็นข้อความครบถ้วน</p>' +
              '<div class="row-wrap">' +
                '<a href="#p01" class="btn btn-primary">แก้ไขและส่งใหม่</a>' +
                '<a href="tel:053000111" class="btn btn-secondary">💬 ติดต่อเจ้าหน้าที่</a>' +
              '</div>' +
            '</div>'
          : '<div class="card card--highlight stack">' +
              '<h2 style="margin:0;">✅ บัญชีกลุ่มของคุณได้รับการอนุมัติแล้ว</h2>' +
              '<p style="margin:0;">สามารถเพิ่มสินค้าและจัดการข้อมูลกลุ่มผู้ผลิตได้ทันที</p>' +
              '<a href="#p04" class="btn btn-primary">เข้าสู่หน้าหลักผู้ผลิต (P04) →</a>' +
            '</div>');

    root.querySelectorAll('[data-p03-st]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.state.producerApprovalPreview = btn.getAttribute('data-p03-st');
        renderP03(root);
      });
    });
  }

  /* ------------------------------------------------------------------------
     P04: หน้าหลักผู้ผลิต / แดชบอร์ด (FR-06, 10)
     ------------------------------------------------------------------------ */
  function renderP04(root) {
    const producer = S.getProducerById(S.state.currentProducerId);
    const myProducts = S.state.products.filter(function (p) { return p.producerId === producer.id; });
    const pendingCount = myProducts.filter(function (p) { return p.approvalStatus === 'pending'; }).length;
    const unreadInq = S.state.inquiries.filter(function (i) { return i.producerId === producer.id && i.status === 'unread'; });
    const totalViews = myProducts.reduce(function (sum, p) { return sum + (p.views || 0); }, 0);
    const totalContacts = myProducts.reduce(function (sum, p) { return sum + (p.contacts || 0); }, 0);

    root.innerHTML =
      '<h1 class="page-title">สวัสดี ' + UI.escapeHtml(producer.nameTh) + ' 👋</h1>' +

      (!S.state.lastConfirmed30Days
        ? '<div class="card card--warning row-between" style="margin-bottom:14px; flex-wrap:wrap;">' +
            '<div>' +
              '<strong>⚠ ยืนยันข้อมูลสินค้าประจำ 30 วัน (เหลือ 5 วัน)</strong>' +
              '<div class="text-sm">ยืนยันว่าสต็อกและราคาสินค้าของคุณเป็นปัจจุบัน เพื่อไม่ให้ระบบซ่อนสินค้าอัตโนมัติ</div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-sm" id="p04-confirm-30">ยืนยันเลย (Demo)</button>' +
          '</div>'
        : '<div class="card card--highlight" style="margin-bottom:14px;">✔ ยืนยันข้อมูลสินค้าในตัวอย่าง Session นี้แล้ว (Demo Preview — ยังไม่มี Backend)</div>') +

      '<button type="button" class="btn btn-primary btn-lg btn-block" id="p04-add-cta" style="margin-bottom:16px;">' +
        '➕ เพิ่มสินค้าใหม่' +
      '</button>' +

      '<div class="grid-cards">' +
        '<div class="card stack">' +
          '<div class="row-between"><strong>สถิติสัปดาห์นี้</strong><a href="#p08" class="btn btn-ghost btn-sm">ดูทั้งหมด →</a></div>' +
          '<div class="row-between">' +
            '<div><div class="text-xs text-muted">👁 ยอดเข้าชม</div><div style="font-size:1.5rem; font-weight:700;">' + totalViews + '</div></div>' +
            '<div><div class="text-xs text-muted">💬 ผู้ติดต่อ</div><div style="font-size:1.5rem; font-weight:700;">' + totalContacts + '</div></div>' +
          '</div>' +
        '</div>' +

        '<div class="card stack">' +
          '<div class="row-between"><strong>ข้อความสอบถามใหม่ (' + unreadInq.length + ')</strong><a href="#p07" class="btn btn-ghost btn-sm">เปิดอ่าน →</a></div>' +
          (unreadInq.length
            ? '<p class="text-sm" style="margin:0;"><strong>' + UI.escapeHtml(unreadInq[0].buyerName) + ':</strong> ' + UI.escapeHtml(unreadInq[0].message) + '</p>'
            : '<p class="text-sm text-muted" style="margin:0;">ไม่มีข้อความใหม่ที่ยังไม่อ่าน</p>') +
        '</div>' +
      '</div>' +

      '<div class="card row-between" style="margin-top:14px;">' +
        '<div>' +
          '<strong>📦 สินค้าของฉัน: ' + myProducts.length + ' รายการ</strong>' +
          '<div class="text-sm text-muted">รอตรวจสอบ ' + pendingCount + ' รายการ</div>' +
        '</div>' +
        '<a href="#p05" class="btn btn-secondary">จัดการสินค้า →</a>' +
      '</div>';

    const confirmBtn = document.getElementById('p04-confirm-30');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        S.state.lastConfirmed30Days = true;
        UI.showToast('ยืนยันสถานะข้อมูลในโหมดตัวอย่างแล้ว (ยังไม่บันทึกลง DB)');
        renderP04(root);
      });
    }

    document.getElementById('p04-add-cta').addEventListener('click', function () {
      startNewProductWizard();
    });
  }

  function startNewProductWizard(productId) {
    if (productId) {
      const item = S.getProductById(productId);
      if (item) {
        S.state.p06EditingId = item.id;
        S.state.p06Draft = {
          images: JSON.parse(JSON.stringify(item.images || [])),
          nameTh: item.nameTh,
          nameEn: item.nameEn || '',
          category: item.category,
          price: String(item.price),
          sizeWeight: item.sizeWeight || '',
          storyTh: item.storyTh || '',
          ingredientsTh: item.ingredientsTh || '',
          standards: JSON.parse(JSON.stringify(item.standards || [])),
          storageTh: item.storageTh || '',
          altText: (item.images && item.images[0]) ? item.images[0].alt : item.nameTh,
          status: item.status
        };
      }
    } else {
      S.state.p06EditingId = null;
      S.state.p06Draft = {
        images: [],
        nameTh: '',
        nameEn: '',
        category: '',
        price: '',
        sizeWeight: '',
        storyTh: '',
        ingredientsTh: '',
        standards: [],
        storageTh: '',
        altText: '',
        status: 'in_stock'
      };
    }
    S.state.p06Step = 1;
    S.navigate('p06');
  }

  /* ------------------------------------------------------------------------
     P05: สินค้าของฉัน + เปลี่ยนสถานะใน 1 กด (FR-06, US-06)
     ------------------------------------------------------------------------ */
  function renderP05(root) {
    const myProducts = S.state.products.filter(function (p) { return p.producerId === S.state.currentProducerId; });
    const tab = S.state.producerTab;
    const filtered = myProducts.filter(function (p) {
      if (tab === 'all') return true;
      return p.approvalStatus === tab;
    });

    root.innerHTML =
      '<div class="row-between" style="margin-bottom:12px;">' +
        '<h1 class="page-title" style="margin:0;">สินค้าของฉัน</h1>' +
        '<button type="button" class="btn btn-primary btn-sm" id="p05-add-btn">➕ เพิ่ม</button>' +
      '</div>' +

      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (tab === 'all' ? 'is-active' : '') + '" data-p05-tab="all">ทั้งหมด (' + myProducts.length + ')</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'approved' ? 'is-active' : '') + '" data-p05-tab="approved">เผยแพร่</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'pending' ? 'is-active' : '') + '" data-p05-tab="pending">รอตรวจ</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'hidden' ? 'is-active' : '') + '" data-p05-tab="hidden">ซ่อน</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'rejected' ? 'is-active' : '') + '" data-p05-tab="rejected">ไม่ผ่าน</button>' +
      '</div>' +

      '<div class="stack">' +
        (filtered.length
          ? filtered.map(function (p) {
              const cover = (p.images && p.images[0]) ? p.images[0].src : 'assets/images/prod-fabric.svg';
              return (
                '<article class="card stack">' +
                  '<div class="row-wrap" style="flex-wrap:nowrap; align-items:flex-start;">' +
                    '<img src="' + UI.escapeHtml(cover) + '" alt="' + UI.escapeHtml(p.nameTh) + '" style="width:76px; height:76px; object-fit:cover; border-radius:8px; flex-shrink:0;">' +
                    '<div style="flex:1; min-width:0;">' +
                      '<div style="font-weight:700;">' + UI.escapeHtml(p.nameTh) + '</div>' +
                      '<div class="text-sm" style="margin:2px 0 6px;">฿' + Number(p.price).toLocaleString('th-TH') + ' · ' + UI.renderStatusBadge(p.approvalStatus) + '</div>' +
                      (p.approvalStatus === 'rejected' && p.rejectReason
                        ? '<p class="text-xs" style="margin:0; color:var(--color-danger);">เหตุผล: ' + UI.escapeHtml(p.rejectReason) + '</p>'
                        : '') +
                    '</div>' +
                  '</div>' +

                  (p.approvalStatus === 'approved'
                    ? '<div class="row-between">' +
                        '<label class="text-sm" for="st-' + UI.escapeHtml(p.id) + '"><strong>สถานะสินค้า (เปลี่ยนใน 1 กด):</strong></label>' +
                        '<select id="st-' + UI.escapeHtml(p.id) + '" class="form-select p05-status-sel" data-prod-id="' + UI.escapeHtml(p.id) + '" style="width:auto;">' +
                          '<option value="in_stock" ' + (p.status === 'in_stock' ? 'selected' : '') + '>🟢 มีของ</option>' +
                          '<option value="preorder" ' + (p.status === 'preorder' ? 'selected' : '') + '>🟡 พรีออเดอร์</option>' +
                          '<option value="out_of_stock" ' + (p.status === 'out_of_stock' ? 'selected' : '') + '>🔴 หมด</option>' +
                        '</select>' +
                      '</div>'
                    : '') +

                  '<div class="row-wrap">' +
                    '<button type="button" class="btn btn-secondary btn-sm p05-edit" data-id="' + UI.escapeHtml(p.id) + '">✏ แก้ไข</button>' +
                    (p.approvalStatus === 'approved' || p.approvalStatus === 'hidden'
                      ? '<button type="button" class="btn btn-secondary btn-sm p05-hide" data-id="' + UI.escapeHtml(p.id) + '">' + (p.approvalStatus === 'hidden' ? '👁 แสดงสินค้า' : '🙈 ซ่อน') + '</button>'
                      : '') +
                    '<button type="button" class="btn btn-danger-outline btn-sm p05-del" data-id="' + UI.escapeHtml(p.id) + '">🗑 ลบ</button>' +
                  '</div>' +
                '</article>'
              );
            }).join('')
          : '<div class="empty-state">ไม่มีสินค้าในแท็บนี้</div>') +
      '</div>';

    document.getElementById('p05-add-btn').addEventListener('click', function () {
      startNewProductWizard();
    });

    root.querySelectorAll('[data-p05-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.state.producerTab = btn.getAttribute('data-p05-tab');
        renderP05(root);
      });
    });

    // 1-tap status change with 5-sec Undo Toast (US-06, Demo notice)
    root.querySelectorAll('.p05-status-sel').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const pid = sel.getAttribute('data-prod-id');
        const prod = S.getProductById(pid);
        if (!prod) return;
        const prev = prod.status;
        prod.status = sel.value;
        UI.showToast('อัปเดตตัวอย่างสถานะบนหน้าจอแล้ว (โหมด Demo — ยังไม่บันทึกฐานข้อมูล)', function () {
          prod.status = prev;
          renderP05(root);
        });
      });
    });

    root.querySelectorAll('.p05-edit').forEach(function (btn) {
      btn.addEventListener('click', function () {
        startNewProductWizard(btn.getAttribute('data-id'));
      });
    });

    root.querySelectorAll('.p05-hide').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const prod = S.getProductById(btn.getAttribute('data-id'));
        if (!prod) return;
        prod.approvalStatus = prod.approvalStatus === 'hidden' ? 'approved' : 'hidden';
        UI.showToast('เปลี่ยนการแสดงผลในโหมดตัวอย่างแล้ว (Demo)');
        renderP05(root);
      });
    });

    root.querySelectorAll('.p05-del').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const prod = S.getProductById(btn.getAttribute('data-id'));
        if (!prod) return;
        UI.openModal({
          title: 'ยืนยันการลบ (โหมดตัวอย่าง)',
          bodyHtml: '<p>ต้องการลบ <strong>"' + UI.escapeHtml(prod.nameTh) + '"</strong> ออกจากรายการตัวอย่างใช่หรือไม่?</p>' +
            '<p class="text-xs text-muted">หมายเหตุ: เป็นการลบเฉพาะข้อมูลจำลองใน Session ปัจจุบันเท่านั้น</p>',
          footerHtml:
            '<button type="button" class="btn btn-secondary" id="p05-del-cancel">ยกเลิก</button>' +
            '<button type="button" class="btn btn-danger" style="flex:1;" id="p05-del-confirm">ลบ (Demo)</button>'
        });
        document.getElementById('p05-del-cancel').addEventListener('click', UI.closeModal);
        document.getElementById('p05-del-confirm').addEventListener('click', function () {
          S.state.products = S.state.products.filter(function (x) { return x.id !== prod.id; });
          UI.closeModal();
          UI.showToast('ลบรายการตัวอย่างใน Session นี้แล้ว (Demo)');
          renderP05(root);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     P06: เพิ่ม/แก้ไขสินค้า 4 ขั้น (FR-06, NFR-02, US-05)
     ------------------------------------------------------------------------ */
  function renderP06(root) {
    const d = S.state.p06Draft;
    const labels = ['รูปภาพสินค้า', 'ข้อมูลพื้นฐาน', 'รายละเอียดและมาตรฐาน', 'ตรวจทานและส่ง'];

    function paint() {
      let body = '';

      if (S.state.p06Step === 1) {
        const slots = [];
        for (let i = 0; i < 5; i++) {
          const img = d.images[i];
          if (img) {
            slots.push(
              '<div class="photo-slot">' +
                '<img src="' + UI.escapeHtml(img.src) + '" alt="' + UI.escapeHtml(img.alt || 'รูปสินค้า') + '">' +
                (i === 0 ? '<span class="photo-slot__cover-tag">หน้าปก</span>' : '') +
              '</div>'
            );
          } else {
            slots.push('<div class="photo-slot"><span>➕<br>รูปที่ ' + (i + 1) + '</span></div>');
          }
        }
        body =
          '<form id="p06-s1" class="card" novalidate>' +
            '<h2 style="margin:0 0 8px; font-size:1.125rem;">ใส่รูปสินค้า (สูงสุด 5 รูป)</h2>' +
            '<div class="photo-slots" style="margin-bottom:12px;">' + slots.join('') + '</div>' +
            '<div class="form-group">' +
              '<label class="btn btn-secondary btn-block" for="p06-files">📷 ถ่ายรูป / เลือกรูปจากเครื่อง (JPG, PNG, WebP ≤ 5MB)</label>' +
              '<input id="p06-files" name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" capture="environment" class="sr-only">' +
              '<div class="form-error" data-error-for="photos" hidden></div>' +
            '</div>' +
            '<div class="row-wrap" style="margin-bottom:12px;">' +
              '<button type="button" class="btn btn-ghost btn-sm" id="p06-use-sample">✨ ใส่รูปตัวอย่างเพื่อทดสอบ</button>' +
              (d.images.length ? '<button type="button" class="btn btn-ghost btn-sm" id="p06-clear-imgs">ล้างรูป</button>' : '') +
            '</div>' +
            '<div class="card card--highlight text-sm" style="margin-bottom:14px;">' +
              '💡 <strong>คำแนะนำ:</strong> ถ่ายในที่สว่าง พื้นหลังเรียบ รูปแรกจะเป็นรูปหน้าปก (ระบบจะบีบอัดรูปฝั่งเบราว์เซอร์เมื่อเชื่อมต่อ Backend)' +
            '</div>' +
            '<button type="submit" class="btn btn-primary btn-block">ถัดไป →</button>' +
          '</form>';
      } else if (S.state.p06Step === 2) {
        body =
          '<form id="p06-s2" class="card" novalidate>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-nameth">ชื่อสินค้า (ภาษาไทย) <span class="form-required">*</span></label>' +
              '<input class="form-control" id="p06-nameth" name="nameTh" type="text" value="' + UI.escapeHtml(d.nameTh) + '" placeholder="เช่น ผ้าทอลายขิดย้อมคราม">' +
              '<div class="form-error" data-error-for="nameTh" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-nameen">ชื่อสินค้า (English - สำหรับนักท่องเที่ยว)</label>' +
              '<input class="form-control" id="p06-nameen" name="nameEn" type="text" value="' + UI.escapeHtml(d.nameEn) + '" placeholder="e.g. Indigo Handwoven Cloth">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-cat">หมวดหมู่ <span class="form-required">*</span></label>' +
              '<select class="form-select" id="p06-cat" name="category">' +
                '<option value="">-- เลือกหมวดหมู่ --</option>' +
                S.state.categories.filter(function (c) { return c.visible; }).map(function (c) {
                  return '<option value="' + UI.escapeHtml(c.id) + '" ' + (d.category === c.id ? 'selected' : '') + '>' + c.icon + ' ' + UI.escapeHtml(c.nameTh) + '</option>';
                }).join('') +
              '</select>' +
              '<div class="form-error" data-error-for="category" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-price">ราคา (บาท) <span class="form-required">*</span></label>' +
              '<input class="form-control" id="p06-price" name="price" type="number" min="1" value="' + UI.escapeHtml(d.price) + '" placeholder="เช่น 350">' +
              '<div class="form-error" data-error-for="price" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-size">ขนาด / น้ำหนัก</label>' +
              '<input class="form-control" id="p06-size" name="sizeWeight" type="text" value="' + UI.escapeHtml(d.sizeWeight) + '" placeholder="เช่น 250 กรัม หรือ กว้าง 80×180 ซม.">' +
            '</div>' +
            '<div class="row-between">' +
              '<button type="button" class="btn btn-secondary" id="p06-b2">← ย้อนกลับ</button>' +
              '<button type="submit" class="btn btn-primary" style="flex:1;">ถัดไป →</button>' +
            '</div>' +
          '</form>';
      } else if (S.state.p06Step === 3) {
        const altSuggested = d.altText || (d.nameTh ? 'ภาพสินค้า ' + d.nameTh : '');
        body =
          '<form id="p06-s3" class="card" novalidate>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-story">เรื่องราวสินค้า</label>' +
              '<textarea class="form-textarea" id="p06-story" name="storyTh" placeholder="เล่าที่มา ภูมิปัญญา หรือความพิเศษของสินค้า">' + UI.escapeHtml(d.storyTh) + '</textarea>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-ing">ส่วนประกอบ / วัสดุ</label>' +
              '<input class="form-control" id="p06-ing" name="ingredientsTh" type="text" value="' + UI.escapeHtml(d.ingredientsTh) + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<span class="form-label">มาตรฐานรับรอง (ข้ามได้)</span>' +
              '<div class="row-wrap">' +
                S.state.standards.filter(function (s) { return s.visible; }).map(function (st) {
                  const chk = d.standards.includes(st.id) ? 'checked' : '';
                  return '<label class="check-option" style="flex:1 1 30%;"><input type="checkbox" name="std" value="' + UI.escapeHtml(st.id) + '" ' + chk + '> <span>' + UI.escapeHtml(st.nameTh) + '</span></label>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-storage">วิธีเก็บรักษา</label>' +
              '<input class="form-control" id="p06-storage" name="storageTh" type="text" value="' + UI.escapeHtml(d.storageTh) + '">' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="p06-alt">คำอธิบายภาพสำหรับผู้พิการทางสายตา (Alt Text - NFR-06)</label>' +
              '<input class="form-control" id="p06-alt" name="altText" type="text" value="' + UI.escapeHtml(altSuggested) + '">' +
              '<span class="form-help">ระบบช่วยสร้างจากชื่อสินค้าให้โดยอัตโนมัติ แก้ไขเพิ่มเติมได้</span>' +
            '</div>' +
            '<div class="row-between">' +
              '<button type="button" class="btn btn-secondary" id="p06-b3">← ย้อนกลับ</button>' +
              '<button type="submit" class="btn btn-primary" style="flex:1;">ถัดไป →</button>' +
            '</div>' +
          '</form>';
      } else {
        const cover = d.images[0] ? d.images[0].src : 'assets/images/prod-fabric.svg';
        body =
          '<div id="p06-stage" class="card stack">' +
            '<div class="row-wrap" style="flex-wrap:nowrap;">' +
              '<img src="' + UI.escapeHtml(cover) + '" alt="' + UI.escapeHtml(d.altText || d.nameTh) + '" style="width:76px; height:76px; object-fit:cover; border-radius:8px;">' +
              '<div>' +
                '<div style="font-weight:700;">' + UI.escapeHtml(d.nameTh) + '</div>' +
                '<div style="color:var(--color-primary); font-weight:700;">฿' + Number(d.price || 0).toLocaleString('th-TH') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="text-sm">' +
              '<div>✔ รูปภาพ ' + d.images.length + ' รูป · ✔ ชื่อสินค้า · ✔ ราคา</div>' +
              (d.standards.length === 0 ? '<div style="color:var(--color-warning);">⚠ ยังไม่ได้ใส่มาตรฐานรับรอง (ข้ามได้)</div>' : '<div>✔ มาตรฐาน: ' + UI.escapeHtml(d.standards.join(', ')) + '</div>') +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;">' +
              '<span class="form-label">สถานะสินค้าเริ่มต้น</span>' +
              '<div class="row-wrap">' +
                '<label class="check-option"><input type="radio" name="p06st" value="in_stock" ' + (d.status === 'in_stock' ? 'checked' : '') + '> <span>🟢 มีของ</span></label>' +
                '<label class="check-option"><input type="radio" name="p06st" value="preorder" ' + (d.status === 'preorder' ? 'checked' : '') + '> <span>🟡 พรีออเดอร์</span></label>' +
                '<label class="check-option"><input type="radio" name="p06st" value="out_of_stock" ' + (d.status === 'out_of_stock' ? 'checked' : '') + '> <span>🔴 หมด</span></label>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn btn-secondary" id="p06-preview-btn">👁 ดูตัวอย่างหน้าสินค้า</button>' +
            '<div class="row-between">' +
              '<button type="button" class="btn btn-secondary" id="p06-b4">← ย้อนกลับ</button>' +
              '<button type="button" class="btn btn-secondary" id="p06-draft-btn">ฉบับร่าง (Demo)</button>' +
              '<button type="button" class="btn btn-primary" id="p06-submit-btn">ส่งให้ตรวจสอบ (Demo)</button>' +
            '</div>' +
          '</div>';
      }

      root.innerHTML =
        '<div class="row-between" style="margin-bottom:8px;">' +
          '<h1 class="page-title" style="margin:0;">' + (S.state.p06EditingId ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่') + '</h1>' +
          '<a href="#p05" class="btn btn-ghost btn-sm">ยกเลิก</a>' +
        '</div>' +
        renderStepper(S.state.p06Step, 4, labels) +
        '<p class="text-xs text-muted" style="margin:-8px 0 12px;">💾 เก็บฉบับร่างชั่วคราวใน Session เบราว์เซอร์ระหว่างกรอก (ยังไม่มี Database จริง)</p>' +
        body;

      if (S.state.p06Step === 1) {
        const f1 = document.getElementById('p06-s1');
        document.getElementById('p06-files').addEventListener('change', function (e) {
          V.clearFormErrors(f1);
          const files = Array.from(e.target.files || []).slice(0, 5 - d.images.length);
          for (let i = 0; i < files.length; i++) {
            const err = V.validateFile(files[i], ['image/jpeg', 'image/png', 'image/webp'], 5 * 1024 * 1024);
            if (err) {
              V.setFieldError(f1, 'photos', err);
              return;
            }
            d.images.push({ src: URL.createObjectURL(files[i]), alt: d.nameTh || files[i].name });
          }
          paint();
        });
        document.getElementById('p06-use-sample').addEventListener('click', function () {
          d.images = [
            { src: 'assets/images/prod-fabric.svg', alt: 'ภาพสินค้าตัวอย่าง 1' },
            { src: 'assets/images/prod-basket.svg', alt: 'ภาพสินค้าตัวอย่าง 2' }
          ];
          paint();
        });
        const clr = document.getElementById('p06-clear-imgs');
        if (clr) clr.addEventListener('click', function () { d.images = []; paint(); });
        f1.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(f1);
          if (!d.images.length) {
            V.setFieldError(f1, 'photos', 'กรุณาใส่รูปสินค้าอย่างน้อย 1 รูป (หรือกด "ใส่รูปตัวอย่างเพื่อทดสอบ")');
            return;
          }
          S.state.p06Step = 2;
          paint();
        });
      } else if (S.state.p06Step === 2) {
        const f2 = document.getElementById('p06-s2');
        document.getElementById('p06-b2').addEventListener('click', function () { S.state.p06Step = 1; paint(); });
        f2.addEventListener('submit', function (e) {
          e.preventDefault();
          V.clearFormErrors(f2);
          d.nameTh = f2.nameTh.value.trim();
          d.nameEn = f2.nameEn.value.trim();
          d.category = f2.category.value;
          d.price = f2.price.value.trim();
          d.sizeWeight = f2.sizeWeight.value.trim();
          let ok = true;
          if (d.nameTh.length < 2) { V.setFieldError(f2, 'nameTh', 'กรุณากรอกชื่อสินค้าภาษาไทย'); ok = false; }
          if (!d.category) { V.setFieldError(f2, 'category', 'กรุณาเลือกหมวดหมู่สินค้า'); ok = false; }
          if (!d.price || Number(d.price) <= 0) { V.setFieldError(f2, 'price', 'กรุณากรอกราคามากกว่า 0 บาท'); ok = false; }
          if (!ok) { V.focusFirstInvalid(f2); return; }
          S.state.p06Step = 3;
          paint();
        });
      } else if (S.state.p06Step === 3) {
        const f3 = document.getElementById('p06-s3');
        document.getElementById('p06-b3').addEventListener('click', function () { S.state.p06Step = 2; paint(); });
        f3.addEventListener('submit', function (e) {
          e.preventDefault();
          d.storyTh = f3.storyTh.value.trim();
          d.ingredientsTh = f3.ingredientsTh.value.trim();
          d.standards = Array.from(f3.querySelectorAll('input[name="std"]:checked')).map(function (c) { return c.value; });
          d.storageTh = f3.storageTh.value.trim();
          d.altText = f3.altText.value.trim() || ('ภาพสินค้า ' + d.nameTh);
          if (d.images[0]) d.images[0].alt = d.altText;
          S.state.p06Step = 4;
          paint();
        });
      } else {
        document.getElementById('p06-b4').addEventListener('click', function () { S.state.p06Step = 3; paint(); });
        root.querySelectorAll('input[name="p06st"]').forEach(function (r) {
          r.addEventListener('change', function () { d.status = r.value; });
        });
        document.getElementById('p06-preview-btn').addEventListener('click', function () {
          const cover = d.images[0] ? d.images[0].src : 'assets/images/prod-fabric.svg';
          UI.openModal({
            title: 'ตัวอย่างหน้าสินค้า (Preview)',
            bodyHtml:
              '<img src="' + UI.escapeHtml(cover) + '" alt="' + UI.escapeHtml(d.altText || d.nameTh) + '" style="width:100%; max-height:220px; object-fit:cover; border-radius:10px; margin-bottom:12px;">' +
              '<h3 style="margin:0;">' + UI.escapeHtml(d.nameTh) + '</h3>' +
              (d.nameEn ? '<p class="text-muted text-sm" style="margin:2px 0 8px;">' + UI.escapeHtml(d.nameEn) + '</p>' : '') +
              '<div class="row-between" style="margin:8px 0;"><strong>฿' + Number(d.price || 0).toLocaleString('th-TH') + '</strong>' + UI.renderStatusBadge(d.status) + '</div>' +
              '<p class="text-sm">' + UI.escapeHtml(d.storyTh || 'ยังไม่ได้ระบุเรื่องราวสินค้า') + '</p>'
          });
        });

        function showP06DemoResult(actionLabel) {
          document.getElementById('p06-stage').innerHTML =
            UI.renderDemoAlert(
              'ตรวจสอบข้อมูล 4 ขั้นครบถ้วนแล้ว — ' + actionLabel + ' (โหมดตัวอย่าง Demo)',
              'เนื่องจากยังไม่มี PHP และ Database จึงไม่มีการบันทึกสินค้าจริงลงฐานข้อมูล ข้อมูลฉบับร่างนี้ใช้เพื่อสาธิตขั้นตอนการกรอกและการตรวจสอบเท่านั้น'
            ) +
            '<a href="#p05" class="btn btn-primary">กลับหน้าสินค้าของฉัน (P05)</a>';
        }

        document.getElementById('p06-draft-btn').addEventListener('click', function () {
          showP06DemoResult('ตัวอย่างฉบับร่าง');
        });
        document.getElementById('p06-submit-btn').addEventListener('click', function () {
          showP06DemoResult('ตัวอย่างการส่งให้ Admin ตรวจสอบ');
        });
      }
    }
    paint();
  }

  /* ------------------------------------------------------------------------
     P07: ข้อความสอบถามจากผู้ซื้อ (FR-05)
     ------------------------------------------------------------------------ */
  function renderP07(root) {
    const listAll = S.state.inquiries.filter(function (i) { return i.producerId === S.state.currentProducerId; });
    const tab = S.state.inquiryTab;
    const list = tab === 'unread' ? listAll.filter(function (i) { return i.status === 'unread'; }) : listAll;

    root.innerHTML =
      '<h1 class="page-title">ข้อความสอบถาม</h1>' +
      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (tab === 'all' ? 'is-active' : '') + '" data-inq-tab="all">ทั้งหมด (' + listAll.length + ')</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'unread' ? 'is-active' : '') + '" data-inq-tab="unread">ยังไม่ตอบ</button>' +
      '</div>' +
      '<div class="stack">' +
        list.map(function (inq) {
          const isUnread = inq.status === 'unread';
          return (
            '<article class="card stack">' +
              '<div class="row-between">' +
                '<strong>' + (isUnread ? '🔴 ' : '⚪ ') + UI.escapeHtml(inq.buyerName) + '</strong>' +
                '<span class="text-xs text-muted">' + UI.escapeHtml(inq.createdAt) + '</span>' +
              '</div>' +
              '<div class="text-sm"><strong>สินค้า:</strong> ' + UI.escapeHtml(inq.productName) + '</div>' +
              '<div class="text-sm text-muted">จำนวน ' + inq.qty + ' ชิ้น · ต้องการ ' + UI.escapeHtml(inq.targetDate || '-') + '</div>' +
              '<p class="text-sm" style="margin:0; background:var(--color-surface-alt); padding:10px; border-radius:8px;">' + UI.escapeHtml(inq.message) + '</p>' +
              '<div class="row-wrap">' +
                '<a href="tel:' + UI.escapeHtml(inq.contact.replace(/[^0-9]/g, '')) + '" class="btn btn-secondary btn-sm">📞 โทรกลับ</a>' +
                '<a href="https://line.me" target="_blank" rel="noopener noreferrer" class="btn btn-line btn-sm">💬 LINE</a>' +
                '<button type="button" class="btn btn-ghost btn-sm p07-toggle" data-id="' + UI.escapeHtml(inq.id) + '">' +
                  (isUnread ? 'ทำเครื่องหมายว่าตอบแล้ว (Demo)' : '✔ ตอบแล้ว') +
                '</button>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    root.querySelectorAll('[data-inq-tab]').forEach(function (b) {
      b.addEventListener('click', function () { S.state.inquiryTab = b.getAttribute('data-inq-tab'); renderP07(root); });
    });
    root.querySelectorAll('.p07-toggle').forEach(function (b) {
      b.addEventListener('click', function () {
        const item = S.state.inquiries.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (item) {
          item.status = item.status === 'unread' ? 'replied' : 'unread';
          UI.showToast('เปลี่ยนสถานะข้อความใน Session ตัวอย่างแล้ว (Demo)');
          renderP07(root);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     P08: สถิติสินค้า (FR-10, US-07)
     ------------------------------------------------------------------------ */
  function renderP08(root) {
    const period = S.state.statsPeriod;
    const series = D.PRODUCER_STATS[period] || D.PRODUCER_STATS.weekly;
    const maxVal = Math.max.apply(null, series.map(function (s) { return s.views; }).concat([1]));
    const totalViews = series.reduce(function (a, b) { return a + b.views; }, 0);
    const myProds = S.state.products
      .filter(function (p) { return p.producerId === S.state.currentProducerId; })
      .sort(function (a, b) { return (b.views || 0) - (a.views || 0); });

    root.innerHTML =
      '<h1 class="page-title">สถิติสินค้าของฉัน</h1>' +
      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (period === 'weekly' ? 'is-active' : '') + '" id="p08-weekly">รายสัปดาห์</button>' +
        '<button type="button" class="tab-btn ' + (period === 'monthly' ? 'is-active' : '') + '" id="p08-monthly">รายเดือน</button>' +
      '</div>' +
      '<div class="card stack">' +
        '<div class="text-sm text-muted">กราฟยอดเข้าชม (ข้อมูลจำลอง)</div>' +
        '<div class="bar-chart" role="img" aria-label="กราฟแท่งแสดงยอดเข้าชมสินค้า">' +
          series.map(function (pt) {
            const pct = Math.round((pt.views / maxVal) * 100);
            return (
              '<div class="bar-chart__col">' +
                '<span class="text-xs" style="font-weight:700;">' + pt.views + '</span>' +
                '<div class="bar-chart__bar" style="height:' + pct + '%;"></div>' +
                '<span class="bar-chart__label">' + UI.escapeHtml(pt.label) + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
        '<div class="grid-cards" style="margin-top:8px;">' +
          '<div class="card" style="background:var(--color-surface-alt);"><div>👁 เข้าชมรวม</div><div style="font-size:1.75rem; font-weight:700;">' + totalViews + ' ครั้ง</div></div>' +
          '<div class="card" style="background:var(--color-surface-alt);"><div>💬 ผู้ติดต่อสอบถาม</div><div style="font-size:1.75rem; font-weight:700;">' + (period === 'weekly' ? 34 : 112) + ' ครั้ง</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px;">' +
        '<h2 style="margin:0 0 10px; font-size:1.125rem;">สินค้าที่คนสนใจมากที่สุด</h2>' +
        '<ol style="margin:0; padding-left:20px;">' +
          myProds.slice(0, 3).map(function (p) {
            return '<li style="margin-bottom:6px;"><strong>' + UI.escapeHtml(p.nameTh) + '</strong> — ' + (p.views || 0) + ' ครั้ง</li>';
          }).join('') +
        '</ol>' +
      '</div>';

    document.getElementById('p08-weekly').addEventListener('click', function () { S.state.statsPeriod = 'weekly'; renderP08(root); });
    document.getElementById('p08-monthly').addEventListener('click', function () { S.state.statsPeriod = 'monthly'; renderP08(root); });
  }

  /* ------------------------------------------------------------------------
     P09: โปรไฟล์กลุ่มของฉัน (FR-04)
     ------------------------------------------------------------------------ */
  function renderP09(root) {
    const producer = S.getProducerById(S.state.currentProducerId);
    root.innerHTML =
      '<h1 class="page-title">โปรไฟล์กลุ่มของฉัน</h1>' +
      '<form class="card" id="p09-form" novalidate>' +
        '<div class="form-group">' +
          '<label class="form-label" for="p09-name">ชื่อกลุ่ม / ร้านค้า <span class="form-required">*</span></label>' +
          '<input class="form-control" id="p09-name" name="nameTh" value="' + UI.escapeHtml(producer.nameTh) + '">' +
          '<div class="form-error" data-error-for="nameTh" hidden></div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="p09-dist">อำเภอ / พื้นที่</label>' +
          '<select class="form-select" id="p09-dist" name="district">' +
            D.DISTRICTS.map(function (dist) {
              return '<option value="' + UI.escapeHtml(dist) + '" ' + (producer.district === dist ? 'selected' : '') + '>' + UI.escapeHtml(dist) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="p09-story">เรื่องราวของกลุ่ม <span class="form-required">*</span></label>' +
          '<textarea class="form-textarea" id="p09-story" name="storyTh">' + UI.escapeHtml(producer.storyTh) + '</textarea>' +
          '<div class="form-error" data-error-for="storyTh" hidden></div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label class="form-label" for="p09-line">LINE ID</label>' +
          '<input class="form-control" id="p09-line" name="lineId" value="' + UI.escapeHtml(producer.lineId) + '">' +
        '</div>' +
        '<button type="submit" class="btn btn-primary btn-block">ตรวจสอบข้อมูลโปรไฟล์ (โหมดตัวอย่าง)</button>' +
      '</form>' +
      '<div id="p09-msg" style="margin-top:12px;"></div>';

    const form = document.getElementById('p09-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      V.clearFormErrors(form);
      let ok = true;
      if (form.nameTh.value.trim().length < 3) { V.setFieldError(form, 'nameTh', 'กรุณากรอกชื่อกลุ่มอย่างน้อย 3 ตัวอักษร'); ok = false; }
      if (form.storyTh.value.trim().length < 10) { V.setFieldError(form, 'storyTh', 'กรุณากรอกเรื่องราวอย่างน้อย 10 ตัวอักษร'); ok = false; }
      if (!ok) return;
      document.getElementById('p09-msg').innerHTML = UI.renderDemoAlert('ตรวจสอบฟอร์มโปรไฟล์กลุ่มผ่านแล้ว (Demo)', 'ยังไม่มี Backend จึงไม่ได้บันทึกการแก้ไขลงฐานข้อมูลจริง');
    });
  }

  /* ------------------------------------------------------------------------
     P10: ตั้งค่าบัญชี & PDPA (NFR-04)
     ------------------------------------------------------------------------ */
  function renderP10(root) {
    const producer = S.getProducerById(S.state.currentProducerId);
    root.innerHTML =
      '<h1 class="page-title">ตั้งค่าบัญชีและความเป็นส่วนตัว</h1>' +
      '<div class="card stack">' +
        '<h2 style="margin:0; font-size:1.125rem;">ข้อมูลที่แสดงให้ผู้ซื้อเห็น (PDPA)</h2>' +
        '<div class="switch-row"><span>แสดงเบอร์โทร (' + UI.escapeHtml(producer.phone) + ')</span><input type="checkbox" class="switch-input" id="p10-phone" ' + (producer.showPhone ? 'checked' : '') + '></div>' +
        '<div class="switch-row"><span>แสดง LINE ID (' + UI.escapeHtml(producer.lineId) + ')</span><input type="checkbox" class="switch-input" id="p10-line" ' + (producer.showLine ? 'checked' : '') + '></div>' +
        '<div class="switch-row"><span>แสดงที่อยู่ละเอียด</span><input type="checkbox" class="switch-input" id="p10-addr" ' + (producer.showExactAddress ? 'checked' : '') + '></div>' +
      '</div>' +

      '<div class="card stack" style="margin-top:14px;">' +
        '<h2 style="margin:0; font-size:1.125rem;">จัดการบัญชีและข้อมูลส่วนบุคคล</h2>' +
        '<a href="#p09" class="btn btn-secondary">แก้ไขโปรไฟล์กลุ่ม (P09)</a>' +
        '<a href="#p03" class="btn btn-secondary">ดูหน้าสถานะอนุมัติ (P03)</a>' +
        '<button type="button" class="btn btn-secondary" id="p10-pw-btn">เปลี่ยนรหัสผ่าน (Demo)</button>' +
        '<button type="button" class="btn btn-danger-outline" id="p10-del-btn">ขอลบบัญชีและข้อมูลของฉัน (PDPA)</button>' +
        '<a href="#p02" class="btn btn-ghost">ออกจากระบบ (กลับหน้า P02)</a>' +
      '</div>';

    ['p10-phone', 'p10-line', 'p10-addr'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', function () {
        producer.showPhone = document.getElementById('p10-phone').checked;
        producer.showLine = document.getElementById('p10-line').checked;
        producer.showExactAddress = document.getElementById('p10-addr').checked;
        UI.showToast('อัปเดตตัวอย่างสิทธิ์การแสดงผล (หน้า B09 จะเปลี่ยนตามใน Session นี้)');
      });
    });

    document.getElementById('p10-pw-btn').addEventListener('click', function () {
      UI.openModal({
        title: 'เปลี่ยนรหัสผ่าน (Demo)',
        bodyHtml:
          '<form id="p10-pw-form" novalidate>' +
            '<div class="form-group"><label class="form-label" for="pw-old">รหัสผ่านเดิม *</label><input class="form-control" id="pw-old" name="oldPw" type="password"><div class="form-error" data-error-for="oldPw" hidden></div></div>' +
            '<div class="form-group"><label class="form-label" for="pw-new">รหัสผ่านใหม่ (อย่างน้อย 6 ตัว) *</label><input class="form-control" id="pw-new" name="newPw" type="password"><div class="form-error" data-error-for="newPw" hidden></div></div>' +
            '<button type="submit" class="btn btn-primary btn-block">ตรวจสอบการเปลี่ยนรหัสผ่าน (Demo)</button>' +
          '</form>'
      });
      const pwForm = document.getElementById('p10-pw-form');
      pwForm.addEventListener('submit', function (e) {
        e.preventDefault();
        V.clearFormErrors(pwForm);
        let ok = true;
        if (!pwForm.oldPw.value) { V.setFieldError(pwForm, 'oldPw', 'กรุณากรอกรหัสผ่านเดิม'); ok = false; }
        if (pwForm.newPw.value.length < 6) { V.setFieldError(pwForm, 'newPw', 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร'); ok = false; }
        if (!ok) return;
        UI.closeModal();
        UI.showToast('ตรวจสอบฟอร์มเปลี่ยนรหัสผ่านแล้ว (โหมด Demo — ไม่ได้เปลี่ยนจริง)');
      });
    });

    document.getElementById('p10-del-btn').addEventListener('click', function () {
      UI.openModal({
        title: 'ขอลบบัญชีและข้อมูลส่วนบุคคล (NFR-04)',
        bodyHtml: '<p>เมื่อเชื่อมต่อระบบจริง คำขอลบบัญชีจะลบข้อมูลส่วนตัวและสินค้าทั้งหมดของกลุ่มออกจากแค็ตตาล็อกตามสิทธิ์ PDPA</p>' +
          UI.renderDemoAlert('โหมดตัวอย่าง Demo', 'ปุ่มนี้ใช้สาธิตขั้นตอนการยืนยันตาม PDPA เท่านั้น ยังไม่มีการลบบัญชีจริง'),
        footerHtml: '<button type="button" class="btn btn-primary btn-block" id="p10-close">รับทราบ</button>'
      });
      document.getElementById('p10-close').addEventListener('click', UI.closeModal);
    });
  }

  return {
    renderP01,
    renderP02,
    renderP03,
    renderP04,
    renderP05,
    renderP06,
    renderP07,
    renderP08,
    renderP09,
    renderP10
  };
})();
