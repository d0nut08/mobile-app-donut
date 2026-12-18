/* ==========================================================================
   Admin Views (A01 - A06) ตาม Wireframe และ User Flow ฝั่งผู้ดูแลระบบ
   ========================================================================== */
window.AdminViews = (function () {
  const S = window.AppState;
  const D = window.AppData;
  const UI = window.AppUI;
  const V = window.AppValidation;

  /* ------------------------------------------------------------------------
     A01: แดชบอร์ดภาพรวม (FR-08, FR-10)
     ------------------------------------------------------------------------ */
  function renderA01(root) {
    const pendingProducts = S.state.products.filter(function (p) { return p.approvalStatus === 'pending'; });
    const pendingTotal = S.state.pendingProducers.length + pendingProducts.length;
    const openReports = S.state.reports.filter(function (r) { return r.status === 'open'; });

    const totalProds = S.state.products.length || 1;
    const catCounts = S.state.categories.slice(0, 4).map(function (c) {
      const cnt = S.state.products.filter(function (p) { return p.category === c.id; }).length;
      return { name: c.nameTh, pct: Math.round((cnt / totalProds) * 100) };
    });

    root.innerHTML =
      '<h1 class="page-title">ภาพรวมระบบ (Admin)</h1>' +
      '<div class="grid-kpi">' +
        '<a href="#b08" class="kpi-card" style="color:inherit; text-decoration:none;"><div class="text-xs text-muted">ผู้ผลิต</div><div class="kpi-card__num">' + S.state.producers.length + '</div></a>' +
        '<a href="#b02" class="kpi-card" style="color:inherit; text-decoration:none;"><div class="text-xs text-muted">สินค้า</div><div class="kpi-card__num">' + S.state.products.length + '</div></a>' +
        '<a href="#a02" class="kpi-card" style="color:inherit; text-decoration:none; border-color:var(--color-danger);"><div class="text-xs text-muted">รออนุมัติ</div><div class="kpi-card__num" style="color:var(--color-danger);">🔴 ' + pendingTotal + '</div></a>' +
      '</div>' +

      '<a href="#a04" class="card card--warning row-between" style="margin-top:14px; color:inherit; text-decoration:none;">' +
        '<strong>🚩 รายงานเนื้อหาใหม่ ' + openReports.length + ' รายการ</strong>' +
        '<span>ตรวจสอบ →</span>' +
      '</a>' +

      '<div class="card" style="margin-top:14px;">' +
        '<h2 style="margin:0 0 12px; font-size:1.125rem;">หมวดสินค้าในระบบ (ข้อมูลจำลอง)</h2>' +
        catCounts.map(function (row) {
          return (
            '<div class="hbar-row">' +
              '<span class="text-sm">' + UI.escapeHtml(row.name) + '</span>' +
              '<div class="hbar-track"><div class="hbar-fill" style="width:' + row.pct + '%;"></div></div>' +
              '<span class="text-sm" style="text-align:right;">' + row.pct + '%</span>' +
            '</div>'
          );
        }).join('') +
      '</div>' +

      '<div class="grid-cards" style="margin-top:14px;">' +
        '<a href="#a02" class="btn btn-primary btn-lg">ไปที่คิวรออนุมัติ (' + pendingTotal + ')</a>' +
        '<a href="#a05" class="btn btn-secondary btn-lg">จัดการหมวดหมู่ &amp; มาตรฐาน</a>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     A02: คิวรออนุมัติ (FR-08)
     ------------------------------------------------------------------------ */
  function renderA02(root) {
    const tab = S.state.adminQueueTab;
    const pendingProducers = S.state.pendingProducers;
    const pendingProducts = S.state.products.filter(function (p) { return p.approvalStatus === 'pending'; });

    root.innerHTML =
      '<h1 class="page-title">คิวรออนุมัติ</h1>' +
      '<div class="tabs">' +
        '<button type="button" class="tab-btn ' + (tab === 'producers' ? 'is-active' : '') + '" id="a02-tab-pr">ผู้ผลิต (' + pendingProducers.length + ')</button>' +
        '<button type="button" class="tab-btn ' + (tab === 'products' ? 'is-active' : '') + '" id="a02-tab-pd">สินค้า (' + pendingProducts.length + ')</button>' +
      '</div>' +
      '<div class="stack">' +
        (tab === 'producers'
          ? (pendingProducers.length
              ? pendingProducers.map(function (pp) {
                  return (
                    '<article class="card row-between">' +
                      '<div>' +
                        '<div style="font-weight:700;">' + UI.escapeHtml(pp.nameTh) + '</div>' +
                        '<div class="text-sm text-muted">📍 ' + UI.escapeHtml(pp.district) + ' · ส่งเมื่อ ' + UI.escapeHtml(pp.submittedAgo) + '</div>' +
                      '</div>' +
                      '<a href="#a03?type=producer&id=' + encodeURIComponent(pp.id) + '" class="btn btn-primary btn-sm">ตรวจสอบ →</a>' +
                    '</article>'
                  );
                }).join('')
              : '<div class="empty-state">ไม่มีคิวผู้ผลิตรอตรวจสอบ</div>')
          : (pendingProducts.length
              ? pendingProducts.map(function (pd) {
                  const pr = S.getProducerById(pd.producerId);
                  return (
                    '<article class="card row-between">' +
                      '<div>' +
                        '<div style="font-weight:700;">' + UI.escapeHtml(pd.nameTh) + '</div>' +
                        '<div class="text-sm text-muted">โดย ' + UI.escapeHtml(pr ? pr.nameTh : '-') + ' · ฿' + pd.price + '</div>' +
                      '</div>' +
                      '<a href="#a03?type=product&id=' + encodeURIComponent(pd.id) + '" class="btn btn-primary btn-sm">ตรวจสอบ →</a>' +
                    '</article>'
                  );
                }).join('')
              : '<div class="empty-state">ไม่มีคิวสินค้ารอตรวจสอบ</div>')) +
      '</div>';

    document.getElementById('a02-tab-pr').addEventListener('click', function () { S.state.adminQueueTab = 'producers'; renderA02(root); });
    document.getElementById('a02-tab-pd').addEventListener('click', function () { S.state.adminQueueTab = 'products'; renderA02(root); });
  }

  /* ------------------------------------------------------------------------
     A03: ตรวจสอบและอนุมัติ / ปฏิเสธ (FR-08, US-08)
     ------------------------------------------------------------------------ */
  function renderA03(root, params) {
    const type = params.get('type') || 'producer';
    const defaultProdId = (S.state.products.find(function (p) { return p.approvalStatus === 'pending'; }) || S.state.products[0] || {}).id || '8';
    const defaultPrId = (S.state.pendingProducers[0] && S.state.pendingProducers[0].id) || 'pp1';
    const id = params.get('id') || (type === 'producer' ? defaultPrId : defaultProdId);
    const item = type === 'producer'
      ? (S.state.pendingProducers.find(function (x) { return x.id === id; }) || S.state.pendingProducers[0])
      : (S.getProductById(id) || S.state.products[0]);

    if (!item) {
      root.innerHTML = '<div class="empty-state">ไม่พบรายการที่ต้องการตรวจสอบ <br><a href="#a02" class="btn btn-primary" style="margin-top:12px;">กลับคิวอนุมัติ</a></div>';
      return;
    }

    const previewImg = type === 'producer'
      ? item.previewImg
      : ((item.images && item.images[0]) ? item.images[0].src : 'assets/images/prod-fabric.svg');

    root.innerHTML =
      '<div style="margin-bottom:12px;"><a href="#a02" class="btn btn-secondary btn-sm">← กลับคิวรออนุมัติ</a></div>' +
      '<h1 class="page-title">' + (type === 'producer' ? 'ตรวจสอบผู้ผลิต' : 'ตรวจสอบสินค้า') + '</h1>' +

      '<div id="a03-stage" class="card stack">' +
        (type === 'producer'
          ? '<div><strong>ชื่อกลุ่ม:</strong> ' + UI.escapeHtml(item.nameTh) + '</div>' +
            '<div><strong>พื้นที่:</strong> ' + UI.escapeHtml(item.district) + ' · <strong>โทร:</strong> ' + UI.escapeHtml(item.phone) + '</div>' +
            '<div><strong>เอกสารแนบ:</strong> ' + UI.escapeHtml(item.docName) + '</div>'
          : '<div><strong>ชื่อสินค้า:</strong> ' + UI.escapeHtml(item.nameTh) + '</div>' +
            '<div><strong>ราคา:</strong> ฿' + Number(item.price).toLocaleString('th-TH') + ' · <strong>ขนาด:</strong> ' + UI.escapeHtml(item.sizeWeight || '-') + '</div>' +
            '<div><strong>รายละเอียด:</strong> ' + UI.escapeHtml(item.storyTh || '-') + '</div>') +

        '<div>' +
          '<img src="' + UI.escapeHtml(previewImg) + '" alt="ภาพประกอบการตรวจสอบ" style="width:100%; max-height:220px; object-fit:cover; border-radius:10px; border:1px solid var(--color-border);">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="a03-zoom-btn" style="margin-top:8px;">🔍 ดูภาพเต็ม</button>' +
        '</div>' +

        '<div class="grid-cards">' +
          '<button type="button" class="btn btn-primary btn-lg" id="a03-approve-btn">✅ อนุมัติ (Demo)</button>' +
          '<button type="button" class="btn btn-danger-outline btn-lg" id="a03-show-reject">❌ ปฏิเสธ (ระบุเหตุผล)</button>' +
        '</div>' +

        '<form id="a03-reject-form" class="card card--danger" hidden novalidate>' +
          '<div class="form-group">' +
            '<span class="form-label">เหตุผลที่ไม่อนุมัติ (บังคับเลือก) <span class="form-required">*</span></span>' +
            '<div class="stack" style="gap:8px;">' +
              '<label class="check-option"><input type="radio" name="reason" value="เอกสารหรือรูปภาพไม่ชัดเจน"> <span>เอกสารหรือรูปภาพไม่ชัดเจน</span></label>' +
              '<label class="check-option"><input type="radio" name="reason" value="ข้อมูลไม่ครบถ้วน"> <span>ข้อมูลไม่ครบถ้วน</span></label>' +
              '<label class="check-option"><input type="radio" name="reason" value="อื่น ๆ"> <span>อื่น ๆ (โปรดระบุ)</span></label>' +
            '</div>' +
            '<div class="form-error" data-error-for="reason" hidden></div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="a03-other">รายละเอียดเพิ่มเติม</label>' +
            '<input class="form-control" id="a03-other" name="otherDetail" type="text" placeholder="ระบุเหตุผลที่จะส่งแจ้งผู้ผลิต">' +
            '<div class="form-error" data-error-for="otherDetail" hidden></div>' +
          '</div>' +
          '<button type="submit" class="btn btn-danger btn-block">ยืนยันการปฏิเสธ (Demo)</button>' +
        '</form>' +
      '</div>';

    document.getElementById('a03-zoom-btn').addEventListener('click', function () {
      UI.openModal({
        title: 'ภาพประกอบขนาดเต็ม',
        bodyHtml: '<img src="' + UI.escapeHtml(previewImg) + '" alt="ภาพขนาดเต็ม" style="width:100%; border-radius:8px;">'
      });
    });

    document.getElementById('a03-approve-btn').addEventListener('click', function () {
      document.getElementById('a03-stage').innerHTML =
        UI.renderDemoAlert(
          'จำลองการกด "อนุมัติ" เรียบร้อย (Demo Mode)',
          'ยังไม่มี Backend/Database เชื่อมต่อ จึงยังไม่ได้อัปเดตสถานะในฐานข้อมูลหรือส่งอีเมล/LINE แจ้งผู้ผลิตจริง'
        ) +
        '<a href="#a02" class="btn btn-primary">กลับคิวรออนุมัติ</a>';
    });

    const rejectForm = document.getElementById('a03-reject-form');
    document.getElementById('a03-show-reject').addEventListener('click', function () {
      rejectForm.hidden = !rejectForm.hidden;
    });

    rejectForm.addEventListener('submit', function (e) {
      e.preventDefault();
      V.clearFormErrors(rejectForm);
      const checked = rejectForm.querySelector('input[name="reason"]:checked');
      const other = rejectForm.otherDetail.value.trim();
      let ok = true;
      if (!checked) { V.setFieldError(rejectForm, 'reason', 'กรุณาเลือกเหตุผลในการปฏิเสธ'); ok = false; }
      if (checked && checked.value === 'อื่น ๆ' && other.length < 4) {
        V.setFieldError(rejectForm, 'otherDetail', 'กรุณาระบุรายละเอียดเพิ่มเติมเมื่อเลือก "อื่น ๆ"');
        ok = false;
      }
      if (!ok) return;

      document.getElementById('a03-stage').innerHTML =
        UI.renderDemoAlert(
          'ตรวจสอบเหตุผลการปฏิเสธครบถ้วนแล้ว (Demo Mode)',
          'เหตุผลที่ระบุ: "' + (other || checked.value) + '" — ยังไม่มี Backend จึงยังไม่ได้บันทึกหรือส่งแจ้งผู้ผลิตจริง'
        ) +
        '<a href="#a02" class="btn btn-primary">กลับคิวรออนุมัติ</a>';
    });
  }

  /* ------------------------------------------------------------------------
     A04: จัดการรายงานเนื้อหาไม่เหมาะสม (FR-08)
     ------------------------------------------------------------------------ */
  function renderA04(root) {
    root.innerHTML =
      '<h1 class="page-title">🚩 รายงานเนื้อหาไม่เหมาะสม</h1>' +
      '<div class="stack">' +
        S.state.reports.map(function (r) {
          return (
            '<article class="card stack">' +
              '<div class="row-between">' +
                '<strong>' + UI.escapeHtml(r.productName) + '</strong>' +
                '<span class="status-badge ' + (r.status === 'open' ? 'status-badge--pending' : 'status-badge--approved') + '">' + (r.status === 'open' ? 'รอตรวจ' : 'ปิดเรื่องแล้ว (Demo)') + '</span>' +
              '</div>' +
              '<div class="text-sm"><strong>เหตุผล:</strong> ' + UI.escapeHtml(r.reason) + '</div>' +
              '<div class="text-sm text-muted">' + UI.escapeHtml(r.detail) + '</div>' +
              '<div class="row-wrap">' +
                '<a href="#b04?id=' + encodeURIComponent(r.productId) + '" class="btn btn-secondary btn-sm">ดูสินค้า</a>' +
                '<button type="button" class="btn btn-danger-outline btn-sm a04-act" data-id="' + UI.escapeHtml(r.id) + '" data-act="hide">ซ่อนสินค้า (Demo)</button>' +
                '<button type="button" class="btn btn-primary btn-sm a04-act" data-id="' + UI.escapeHtml(r.id) + '" data-act="dismiss">ไม่พบปัญหา (Demo)</button>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    root.querySelectorAll('.a04-act').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const rep = S.state.reports.find(function (x) { return x.id === btn.getAttribute('data-id'); });
        if (rep) rep.status = 'resolved';
        UI.showToast('อัปเดตสถานะรายงานใน Session ตัวอย่างแล้ว (Demo — ยังไม่บันทึกฐานข้อมูล)');
        renderA04(root);
      });
    });
  }

  /* ------------------------------------------------------------------------
     A05: จัดการหมวดหมู่และมาตรฐานรับรอง (FR-02, FR-08)
     ------------------------------------------------------------------------ */
  function renderA05(root) {
    root.innerHTML =
      '<h1 class="page-title">จัดการหมวดหมู่และมาตรฐาน</h1>' +
      '<form class="card" id="a05-add-form" novalidate style="margin-bottom:14px;">' +
        '<h2 style="margin:0 0 10px; font-size:1.125rem;">➕ เพิ่มรายการใหม่ (โหมดตัวอย่าง)</h2>' +
        '<div class="grid-cards">' +
          '<div class="form-group" style="margin-bottom:0;">' +
            '<label class="form-label" for="a05-type">ประเภท</label>' +
            '<select id="a05-type" name="kind" class="form-select">' +
              '<option value="category">หมวดหมู่สินค้า</option>' +
              '<option value="standard">มาตรฐานรับรอง</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="margin-bottom:0;">' +
            '<label class="form-label" for="a05-name">ชื่อรายการ (ภาษาไทย) <span class="form-required">*</span></label>' +
            '<input id="a05-name" name="title" class="form-control" type="text" placeholder="เช่น เครื่องปั้นดินเผา หรือ ฮาลาล">' +
            '<div class="form-error" data-error-for="title" hidden></div>' +
          '</div>' +
        '</div>' +
        '<button type="submit" class="btn btn-primary" style="margin-top:12px;">เพิ่มในตัวอย่างหน้าจอ (Demo)</button>' +
      '</form>' +

      '<div class="grid-cards">' +
        '<section class="card stack">' +
          '<h2 style="margin:0; font-size:1.125rem;">หมวดหมู่สินค้า</h2>' +
          S.state.categories.map(function (c) {
            return (
              '<div class="row-between" style="border-bottom:1px solid var(--color-border); padding-bottom:8px;">' +
                '<span class="row-wrap">' + UI.categoryIcon(c) + ' <strong>' + UI.escapeHtml(c.nameTh) + '</strong> ' + (c.visible ? '' : '<span class="text-xs text-muted">(ซ่อน)</span>') + '</span>' +
                '<div class="row-wrap">' +
                  '<button type="button" class="btn btn-secondary btn-sm a05-toggle-cat" data-id="' + UI.escapeHtml(c.id) + '">' + (c.visible ? 'ซ่อน' : 'แสดง') + '</button>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</section>' +

        '<section class="card stack">' +
          '<h2 style="margin:0; font-size:1.125rem;">มาตรฐานรับรอง</h2>' +
          S.state.standards.map(function (st) {
            return (
              '<div class="row-between" style="border-bottom:1px solid var(--color-border); padding-bottom:8px;">' +
                '<span>🏅 <strong>' + UI.escapeHtml(st.nameTh) + '</strong> ' + (st.visible ? '' : '<span class="text-xs text-muted">(ซ่อน)</span>') + '</span>' +
                '<button type="button" class="btn btn-secondary btn-sm a05-toggle-std" data-id="' + UI.escapeHtml(st.id) + '">' + (st.visible ? 'ซ่อน' : 'แสดง') + '</button>' +
              '</div>'
            );
          }).join('') +
        '</section>' +
      '</div>';

    const form = document.getElementById('a05-add-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      V.clearFormErrors(form);
      const title = form.title.value.trim();
      if (title.length < 2) {
        V.setFieldError(form, 'title', 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร');
        return;
      }
      if (form.kind.value === 'category') {
        S.state.categories.push({ id: 'cat_' + Date.now(), icon: '🏷️', nameTh: title, nameEn: title, visible: true });
      } else {
        S.state.standards.push({ id: title, nameTh: title, nameEn: title, visible: true });
      }
      UI.showToast('เพิ่ม "' + title + '" ใน Session ตัวอย่างแล้ว (Demo — ยังไม่บันทึก DB)');
      renderA05(root);
    });

    root.querySelectorAll('.a05-toggle-cat').forEach(function (b) {
      b.addEventListener('click', function () {
        const cat = S.state.categories.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (cat) cat.visible = !cat.visible;
        renderA05(root);
      });
    });
    root.querySelectorAll('.a05-toggle-std').forEach(function (b) {
      b.addEventListener('click', function () {
        const std = S.state.standards.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (std) std.visible = !std.visible;
        renderA05(root);
      });
    });
  }

  /* ------------------------------------------------------------------------
     A06: รายงานและส่งออก CSV (FR-10, US-09)
     ------------------------------------------------------------------------ */
  function renderA06(root) {
    let reportType = 'producers';
    let district = '';
    let fromDate = '2026-11-01';
    let toDate = '2026-12-03';

    function buildRows() {
      if (reportType === 'producers') {
        return S.state.producers
          .filter(function (pr) { return !district || pr.district === district; })
          .map(function (pr) {
            const count = S.state.products.filter(function (p) { return p.producerId === pr.id; }).length;
            return [pr.id, pr.nameTh, pr.district, pr.phone, String(count)];
          });
      }
      return S.state.products
        .filter(function (pd) {
          const pr = S.getProducerById(pd.producerId);
          return !district || (pr && pr.district === district);
        })
        .map(function (pd) {
          const pr = S.getProducerById(pd.producerId);
          return [pd.id, pd.nameTh, UI.categoryName(pd.category), String(pd.price), pr ? pr.district : '-', pd.approvalStatus];
        });
    }

    function paint() {
      const headers = reportType === 'producers'
        ? ['รหัส', 'ชื่อกลุ่มผู้ผลิต', 'อำเภอ', 'เบอร์ติดต่อ', 'จำนวนสินค้า']
        : ['รหัส', 'ชื่อสินค้า', 'หมวดหมู่', 'ราคา (บาท)', 'พื้นที่', 'สถานะอนุมัติ'];
      const rows = buildRows();

      root.innerHTML =
        '<h1 class="page-title">รายงานและส่งออก CSV</h1>' +
        '<form class="card" id="a06-form" novalidate style="margin-bottom:14px;">' +
          '<div class="grid-cards">' +
            '<div class="form-group">' +
              '<label class="form-label" for="a06-from">ตั้งแต่วันที่</label>' +
              '<input class="form-control" id="a06-from" name="fromDate" type="date" value="' + UI.escapeHtml(fromDate) + '">' +
              '<div class="form-error" data-error-for="fromDate" hidden></div>' +
            '</div>' +
            '<div class="form-group">' +
              '<label class="form-label" for="a06-to">ถึงวันที่</label>' +
              '<input class="form-control" id="a06-to" name="toDate" type="date" value="' + UI.escapeHtml(toDate) + '">' +
            '</div>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="a06-dist">พื้นที่ / อำเภอ</label>' +
            '<select class="form-select" id="a06-dist" name="district">' +
              '<option value="">ทุกพื้นที่</option>' +
              D.DISTRICTS.map(function (d) {
                return '<option value="' + UI.escapeHtml(d) + '" ' + (district === d ? 'selected' : '') + '>' + UI.escapeHtml(d) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<span class="form-label">ประเภทรายงาน</span>' +
            '<div class="row-wrap">' +
              '<label class="check-option"><input type="radio" name="rtype" value="producers" ' + (reportType === 'producers' ? 'checked' : '') + '> <span>สรุปผู้ผลิต</span></label>' +
              '<label class="check-option"><input type="radio" name="rtype" value="products" ' + (reportType === 'products' ? 'checked' : '') + '> <span>สรุปสินค้า</span></label>' +
            '</div>' +
          '</div>' +
          '<button type="submit" class="btn btn-primary btn-block">⬇ ส่งออกไฟล์ CSV (ข้อมูลจำลอง Demo)</button>' +
        '</form>' +

        '<div class="section-header"><h2 class="section-title">ตัวอย่างข้อมูลก่อนส่งออก (' + rows.length + ' แถว)</h2></div>' +
        '<div class="table-scroll">' +
          '<table class="data-table">' +
            '<thead><tr>' + headers.map(function (h) { return '<th>' + UI.escapeHtml(h) + '</th>'; }).join('') + '</tr></thead>' +
            '<tbody>' +
              rows.map(function (r) {
                return '<tr>' + r.map(function (c) { return '<td>' + UI.escapeHtml(c) + '</td>'; }).join('') + '</tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>';

      const form = document.getElementById('a06-form');
      form.district.addEventListener('change', function (e) { district = e.target.value; paint(); });
      form.querySelectorAll('input[name="rtype"]').forEach(function (r) {
        r.addEventListener('change', function () { reportType = r.value; paint(); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        V.clearFormErrors(form);
        fromDate = form.fromDate.value;
        toDate = form.toDate.value;
        if (fromDate && toDate && fromDate > toDate) {
          V.setFieldError(form, 'fromDate', 'วันที่เริ่มต้นต้องไม่มากกว่าวันที่สิ้นสุด');
          return;
        }
        const csvLines = [headers].concat(rows).map(function (line) {
          return line.map(function (cell) {
            return '"' + String(cell).replace(/"/g, '""') + '"';
          }).join(',');
        });
        const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'demo-' + reportType + '-report.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        UI.showToast('ดาวน์โหลดไฟล์ CSV จากข้อมูลจำลองแล้ว (Demo Data)');
      });
    }
    paint();
  }

  return {
    renderA01,
    renderA02,
    renderA03,
    renderA04,
    renderA05,
    renderA06
  };
})();
