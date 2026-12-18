/* ==========================================================================
   Buyer Views — 5 Core Screens (Home, Search Results, Product Details,
   Order Inquiry, Success Page) + Supporting Screens & 5-Screen Showcase
   ========================================================================== */
window.BuyerViews = (function () {
  const S = window.AppState;
  const D = window.AppData;
  const UI = window.AppUI;
  const V = window.AppValidation;

  function activeFilterCount(f) {
    let n = 0;
    if (f.categories.length) n += f.categories.length;
    if (f.minPrice !== '' || f.maxPrice !== '') n += 1;
    if (f.district) n += 1;
    if (f.standards.length) n += f.standards.length;
    return n;
  }

  /* ------------------------------------------------------------------------
     หน้า 1: Home Page (#b01)
     ------------------------------------------------------------------------ */
  function buildB01Html(isCompactShowcase) {
    const approved = S.getApprovedProducts();
    const bestSellers = approved.filter(function (p) { return p.isBestSeller; });
    const displayProducts = (bestSellers.length >= 4 ? bestSellers : approved).slice(0, 4);
    const visibleCats = S.state.categories.filter(function (c) { return c.visible; });

    return (
      '<div class="buyer-shell">' +
        (isCompactShowcase
          ? '<div class="row-between" style="margin-bottom:12px;">' +
              '<div class="brand-logo">' +
                '<span class="brand-logo__mark">' + UI.icon('leaf') + '</span>' +
                '<span class="brand-logo__text">' +
                  '<span>' + UI.escapeHtml(S.t('brandName')) + '</span>' +
                  '<span class="brand-logo__sub">' + UI.escapeHtml(S.t('brandTagline')) + '</span>' +
                '</span>' +
              '</div>' +
              '<a href="#p02" class="btn btn-secondary btn-sm">' + UI.icon('user', 'ui-icon--sm') + ' เข้าสู่ระบบ</a>' +
            '</div>'
          : '<div class="home-tagline-bar">' +
              UI.icon('leaf', 'ui-icon--sm') +
              '<span>' + UI.escapeHtml(S.t('brandTagline')) + '</span>' +
            '</div>') +

        '<form class="search-box" id="' + (isCompactShowcase ? 'sc-b01-search' : 'b01-search-form') + '" role="search" style="margin-bottom:16px;">' +
          '<span class="search-box__icon" aria-hidden="true">' + UI.icon('search') + '</span>' +
          '<label for="' + (isCompactShowcase ? 'sc-b01-input' : 'b01-search-input') + '" class="sr-only">ค้นหาสินค้า</label>' +
          '<input id="' + (isCompactShowcase ? 'sc-b01-input' : 'b01-search-input') + '" class="search-box__input" type="search" ' +
            'value="' + UI.escapeHtml(S.state.filters.query) + '" ' +
            'placeholder="' + UI.escapeHtml(S.t('searchPlaceholder')) + '">' +
          '<button type="submit" class="btn btn-primary btn-sm">ค้นหา</button>' +
        '</form>' +

        '<section class="hero-banner" aria-label="แบนเนอร์สินค้าชุมชน">' +
          '<div class="hero-banner__media">' +
            '<img src="assets/images/banner-community.jpg" alt="สินค้าหัตถกรรม ผ้าทอ และอาหารแปรรูปชุมชนไทย">' +
          '</div>' +
          '<div class="hero-banner__content">' +
            '<span class="hero-banner__eyebrow">' + UI.icon('leaf', 'ui-icon--sm') + ' ของดีชุมชน ส่งตรงจากท้องถิ่น</span>' +
            '<h1 class="hero-banner__title">คัดสรรภูมิปัญญาท้องถิ่น จากมือผู้ผลิตชุมชนตัวจริง</h1>' +
            '<p class="hero-banner__desc">งานคราฟต์ธรรมชาติ อาหารพื้นบ้าน และผลผลิตเกษตรอินทรีย์ ติดต่อสอบถามผู้ผลิตได้โดยตรง</p>' +
            '<a href="#b02" class="btn btn-primary btn-sm">เลือกชมสินค้าทั้งหมด ' + UI.icon('arrowRight', 'ui-icon--sm') + '</a>' +
          '</div>' +
        '</section>' +

        '<div class="section-header">' +
          '<h2 class="section-title">' + UI.escapeHtml(S.t('categoriesTitle')) + '</h2>' +
          '<a href="#b02" class="btn btn-ghost btn-sm">ดูทั้งหมด ' + UI.icon('chevronRight', 'ui-icon--sm') + '</a>' +
        '</div>' +
        '<div class="category-strip">' +
          visibleCats.slice(0, 4).map(function (cat) {
            const name = S.state.lang === 'en' ? cat.nameEn : cat.nameTh;
            return (
              '<button type="button" class="cat-tile" data-cat-id="' + UI.escapeHtml(cat.id) + '">' +
                '<span class="cat-tile__icon" aria-hidden="true">' + UI.categoryIcon(cat) + '</span>' +
                '<span>' + UI.escapeHtml(name) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">' + UI.escapeHtml(S.t('bestSellersTitle')) + '</h2>' +
          '<a href="#b02" class="btn btn-ghost btn-sm">ดูทั้งหมด ' + UI.icon('chevronRight', 'ui-icon--sm') + '</a>' +
        '</div>' +
        '<div class="grid-2" id="' + (isCompactShowcase ? 'sc-b01-grid' : 'b01-products-grid') + '">' +
          displayProducts.map(function (p) {
            return UI.renderProductCard(p, { showOriginalPrice: false, showBestSellerBadge: true });
          }).join('') +
        '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">' + UI.escapeHtml(S.t('featuredProducers')) + '</h2>' +
          '<a href="#b08" class="btn btn-ghost btn-sm">ดูทั้งหมด ' + UI.icon('chevronRight', 'ui-icon--sm') + '</a>' +
        '</div>' +
        '<div class="producer-strip">' +
          S.state.producers.map(function (pr) {
            return (
              '<button type="button" class="producer-mini-card" data-producer-id="' + UI.escapeHtml(pr.id) + '">' +
                '<img class="avatar-circle" loading="lazy" src="' + UI.escapeHtml(pr.logo) + '" alt="โลโก้ ' + UI.escapeHtml(pr.nameTh) + '">' +
                '<div style="min-width:0;">' +
                  '<div style="font-weight:600; font-size:0.84rem; line-height:1.3; overflow:hidden; text-overflow:ellipsis;">' + UI.escapeHtml(UI.producerName(pr)) + '</div>' +
                  '<div class="text-xs text-muted" style="display:flex; align-items:center; gap:4px; margin-top:2px;">' + UI.icon('mapPin', 'ui-icon--sm') + ' ' + UI.escapeHtml(pr.district) + '</div>' +
                '</div>' +
              '</button>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderB01(root) {
    root.innerHTML = buildB01Html(false);

    document.getElementById('b01-search-form').addEventListener('submit', function (e) {
      e.preventDefault();
      S.state.filters.query = document.getElementById('b01-search-input').value.trim();
      S.state.catalogLimit = 8;
      S.navigate('b02');
    });

    root.querySelectorAll('[data-cat-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.state.filters.categories = [btn.getAttribute('data-cat-id')];
        S.state.catalogLimit = 8;
        S.navigate('b02');
      });
    });

    root.querySelectorAll('[data-producer-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.navigate('b09', { id: btn.getAttribute('data-producer-id') });
      });
    });

    UI.bindFavoriteButtons(document.getElementById('b01-products-grid'));
  }

  /* ------------------------------------------------------------------------
     B03: แผ่นตัวกรองและเรียงลำดับ (Bottom Sheet)
     ------------------------------------------------------------------------ */
  function openFilterSheet(onApply) {
    const draft = JSON.parse(JSON.stringify(S.state.filters));
    const visibleCats = S.state.categories.filter(function (c) { return c.visible; });
    const visibleStds = S.state.standards.filter(function (s) { return s.visible; });

    const bodyHtml =
      '<form id="b03-filter-form" novalidate>' +
        '<div class="form-group">' +
          '<span class="form-label">หมวดหมู่</span>' +
          '<div class="row-wrap">' +
            visibleCats.map(function (c) {
              const checked = draft.categories.includes(c.id) ? 'checked' : '';
              return (
                '<label class="check-option" style="flex:1 1 45%;">' +
                  '<input type="checkbox" name="cat" value="' + UI.escapeHtml(c.id) + '" ' + checked + '>' +
                  '<span class="row-wrap" style="gap:6px;">' + UI.categoryIcon(c) + ' ' + UI.escapeHtml(c.nameTh) + '</span>' +
                '</label>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="form-group">' +
          '<span class="form-label">ช่วงราคา (บาท)</span>' +
          '<div class="row-between">' +
            '<input type="number" min="0" class="form-control" name="minPrice" id="b03-min" placeholder="ต่ำสุด เช่น 50" value="' + UI.escapeHtml(draft.minPrice) + '" aria-label="ราคาต่ำสุด">' +
            '<span>ถึง</span>' +
            '<input type="number" min="0" class="form-control" name="maxPrice" id="b03-max" placeholder="สูงสุด เช่น 500" value="' + UI.escapeHtml(draft.maxPrice) + '" aria-label="ราคาสูงสุด">' +
          '</div>' +
          '<div class="form-error" data-error-for="minPrice" hidden></div>' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label" for="b03-district">ชุมชน / พื้นที่</label>' +
          '<select class="form-select" name="district" id="b03-district">' +
            '<option value="">ทุกอำเภอ</option>' +
            (S.state.districts && S.state.districts.length ? S.state.districts : D.DISTRICTS).map(function (d) {
              return '<option value="' + UI.escapeHtml(d) + '" ' + (draft.district === d ? 'selected' : '') + '>' + UI.escapeHtml(d) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +

        '<div class="form-group">' +
          '<span class="form-label">มาตรฐานรับรอง</span>' +
          '<div class="row-wrap">' +
            visibleStds.map(function (st) {
              const checked = draft.standards.includes(st.id) ? 'checked' : '';
              return (
                '<label class="check-option" style="flex:1 1 30%;">' +
                  '<input type="checkbox" name="std" value="' + UI.escapeHtml(st.id) + '" ' + checked + '>' +
                  '<span>' + UI.escapeHtml(st.nameTh) + '</span>' +
                '</label>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="form-group">' +
          '<span class="form-label">เรียงตาม</span>' +
          '<div class="stack" style="gap:8px;">' +
            '<label class="check-option"><input type="radio" name="sort" value="newest" ' + (draft.sort === 'newest' ? 'checked' : '') + '> <span>ใหม่สุด</span></label>' +
            '<label class="check-option"><input type="radio" name="sort" value="price_asc" ' + (draft.sort === 'price_asc' ? 'checked' : '') + '> <span>ราคาต่ำ → สูง</span></label>' +
            '<label class="check-option"><input type="radio" name="sort" value="price_desc" ' + (draft.sort === 'price_desc' ? 'checked' : '') + '> <span>ราคาสูง → ต่ำ</span></label>' +
          '</div>' +
        '</div>' +
      '</form>';

    const footerHtml =
      '<button type="button" class="btn btn-secondary" id="b03-clear-btn">ล้างทั้งหมด</button>' +
      '<button type="button" class="btn btn-primary" style="flex:1;" id="b03-apply-btn">ดูผลลัพธ์</button>';

    UI.openModal({ title: 'ตัวกรองและเรียงลำดับ', bodyHtml, footerHtml });

    const form = document.getElementById('b03-filter-form');
    const applyBtn = document.getElementById('b03-apply-btn');

    function readDraft() {
      const cats = Array.from(form.querySelectorAll('input[name="cat"]:checked')).map(function (el) { return el.value; });
      const stds = Array.from(form.querySelectorAll('input[name="std"]:checked')).map(function (el) { return el.value; });
      const sortEl = form.querySelector('input[name="sort"]:checked');
      return {
        query: S.state.filters.query,
        categories: cats,
        minPrice: form.minPrice.value.trim(),
        maxPrice: form.maxPrice.value.trim(),
        district: form.district.value,
        standards: stds,
        sort: sortEl ? sortEl.value : 'newest'
      };
    }

    function refreshLiveCount() {
      const next = readDraft();
      const count = S.getFilteredProducts(next).length;
      applyBtn.textContent = 'ดู ' + count + ' รายการ';
    }

    form.addEventListener('change', refreshLiveCount);
    form.addEventListener('input', refreshLiveCount);
    refreshLiveCount();

    document.getElementById('b03-clear-btn').addEventListener('click', function () {
      form.querySelectorAll('input[type="checkbox"]').forEach(function (cb) { cb.checked = false; });
      form.minPrice.value = '';
      form.maxPrice.value = '';
      form.district.value = '';
      form.querySelector('input[name="sort"][value="newest"]').checked = true;
      V.clearFormErrors(form);
      refreshLiveCount();
    });

    applyBtn.addEventListener('click', function () {
      V.clearFormErrors(form);
      const next = readDraft();
      if (next.minPrice !== '' && next.maxPrice !== '' && Number(next.minPrice) > Number(next.maxPrice)) {
        V.setFieldError(form, 'minPrice', 'ราคาต่ำสุดต้องไม่มากกว่าราคาสูงสุด');
        V.focusFirstInvalid(form);
        return;
      }
      S.state.filters = next;
      S.state.catalogLimit = 8;
      UI.closeModal();
      if (typeof onApply === 'function') onApply();
    });
  }

  /* ------------------------------------------------------------------------
     หน้า 2: Search Results (#b02)
     ------------------------------------------------------------------------ */
  function buildB02Html(isShowcase) {
    const f = isShowcase
      ? { query: '', categories: [], minPrice: '', maxPrice: '', district: '', standards: [], sort: 'newest' }
      : S.state.filters;
    const results = S.getFilteredProducts(f);
    const visible = results.slice(0, isShowcase ? 4 : S.state.catalogLimit);
    const filterCnt = activeFilterCount(f);
    const visibleCats = S.state.categories.filter(function (c) { return c.visible; });

    const chips = [];
    if (f.minPrice !== '' || f.maxPrice !== '') {
      chips.push({
        type: 'price',
        value: 'price',
        label: 'ราคา ' + (f.minPrice || '0') + '–' + (f.maxPrice || 'ไม่จำกัด') + ' ฿'
      });
    }
    if (f.district) {
      chips.push({ type: 'district', value: f.district, label: f.district });
    }
    f.standards.forEach(function (std) {
      chips.push({ type: 'std', value: std, label: 'มาตรฐาน ' + std });
    });

    return (
      '<div class="buyer-shell">' +
        '<div class="search-results-head">' +
          '<div>' +
            '<h1 class="page-title" style="margin-bottom:2px; font-size:1.35rem;">ผลการค้นหา</h1>' +
            '<p class="text-xs text-muted" style="margin:0;">สินค้าชุมชนคัดคุณภาพ ส่งตรงจากผู้ผลิต</p>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="' + (isShowcase ? 'sc-b02-viewall' : 'b02-view-all') + '">ดูทั้งหมด</button>' +
        '</div>' +

        '<form class="search-box" id="' + (isShowcase ? 'sc-b02-search-form' : 'b02-search-form') + '" role="search">' +
          '<span class="search-box__icon" aria-hidden="true">' + UI.icon('search') + '</span>' +
          '<label for="' + (isShowcase ? 'sc-b02-search-input' : 'b02-search-input') + '" class="sr-only">ค้นหาสินค้า</label>' +
          '<input id="' + (isShowcase ? 'sc-b02-search-input' : 'b02-search-input') + '" class="search-box__input" type="search" value="' + UI.escapeHtml(f.query) + '" placeholder="' + UI.escapeHtml(S.t('searchPlaceholder')) + '">' +
          (f.query ? '<button type="button" class="icon-btn" id="b02-clear-q" aria-label="ล้างคำค้นหา" style="min-width:34px; min-height:34px;">✕</button>' : '') +
          '<button type="submit" class="btn btn-primary btn-sm">ค้นหา</button>' +
        '</form>' +

        '<!-- ป้ายหมวดหมู่ -->' +
        '<div class="cat-pills-scroll" style="margin-top:12px;" role="tablist" aria-label="ป้ายหมวดหมู่สินค้า">' +
          '<button type="button" class="cat-pill ' + (f.categories.length === 0 ? 'is-active' : '') + '" data-quick-cat="">ทั้งหมด</button>' +
          visibleCats.map(function (c) {
            const active = f.categories.includes(c.id);
            const name = S.state.lang === 'en' ? c.nameEn : c.nameTh;
            return '<button type="button" class="cat-pill ' + (active ? 'is-active' : '') + '" data-quick-cat="' + UI.escapeHtml(c.id) + '">' +
              UI.categoryIcon(c) + ' <span>' + UI.escapeHtml(name) + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +

        '<div class="search-results-meta">' +
          '<p style="margin:0; font-weight:700; font-size:0.95rem;" aria-live="polite">' +
            UI.escapeHtml(S.t('foundCount', { n: results.length })) +
          '</p>' +
          '<div class="row-wrap">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="' + (isShowcase ? 'sc-b02-filter' : 'b02-open-filter') + '">' +
              UI.icon('filter', 'ui-icon--sm') + ' ตัวกรอง' + (filterCnt ? ' (' + filterCnt + ')' : '') +
            '</button>' +
            (isShowcase
              ? ''
              : '<label for="b02-sort" class="sr-only">เรียงตาม</label>' +
                '<select id="b02-sort" class="form-select" style="width:auto; min-height:40px; padding:6px 12px; font-size:0.8125rem;">' +
                  '<option value="newest" ' + (f.sort === 'newest' ? 'selected' : '') + '>ใหม่สุด</option>' +
                  '<option value="price_asc" ' + (f.sort === 'price_asc' ? 'selected' : '') + '>ราคาต่ำ → สูง</option>' +
                  '<option value="price_desc" ' + (f.sort === 'price_desc' ? 'selected' : '') + '>ราคาสูง → ต่ำ</option>' +
                '</select>') +
          '</div>' +
        '</div>' +

        (chips.length
          ? '<div class="row-wrap" style="margin-bottom:12px;">' +
              chips.map(function (ch) {
                return '<span class="chip">' + UI.escapeHtml(ch.label) +
                  '<button type="button" class="chip__remove" data-chip-type="' + ch.type + '" data-chip-val="' + UI.escapeHtml(ch.value) + '" aria-label="ลบตัวกรอง ' + UI.escapeHtml(ch.label) + '">✕</button>' +
                '</span>';
              }).join('') +
            '</div>'
          : '') +

        (results.length
          ? '<div class="grid-2" id="' + (isShowcase ? 'sc-b02-grid' : 'b02-grid') + '">' +
              visible.map(function (p) {
                return UI.renderProductCard(p, { showOriginalPrice: true });
              }).join('') +
            '</div>' +
            (!isShowcase && results.length > visible.length
              ? '<div style="text-align:center; margin-top:20px;">' +
                  '<button type="button" class="btn btn-secondary" id="b02-load-more">' + UI.escapeHtml(S.t('loadMore')) + '</button>' +
                '</div>'
              : '')
          : '<div class="empty-state">' +
              '<div class="empty-state__icon" aria-hidden="true">' + UI.icon('search', 'ui-icon--lg') + '</div>' +
              '<h2 style="margin:0 0 6px; font-size:1.125rem;">ไม่พบสินค้า' + (f.query ? ' "' + UI.escapeHtml(f.query) + '"' : '') + '</h2>' +
              '<p class="text-muted text-sm">ลองคำค้นแนะนำ: ' +
                '<button type="button" class="btn btn-ghost btn-sm suggest-q" data-q="ผ้าทอ">ผ้าทอ</button> · ' +
                '<button type="button" class="btn btn-ghost btn-sm suggest-q" data-q="น้ำพริก">น้ำพริก</button> · ' +
                '<button type="button" class="btn btn-ghost btn-sm suggest-q" data-q="กระเป๋า">กระเป๋า</button>' +
              '</p>' +
              '<div class="row-wrap" style="justify-content:center; margin-top:12px;">' +
                '<button type="button" class="btn btn-primary" id="b02-reset-all">ดูสินค้าทั้งหมด</button>' +
                '<a href="#b01" class="btn btn-secondary">กลับหน้าแรก</a>' +
              '</div>' +
            '</div>') +
      '</div>'
    );
  }

  function renderB02(root) {
    root.innerHTML = buildB02Html(false);

    document.getElementById('b02-search-form').addEventListener('submit', function (e) {
      e.preventDefault();
      S.state.filters.query = document.getElementById('b02-search-input').value.trim();
      renderB02(root);
    });

    document.getElementById('b02-view-all').addEventListener('click', function () {
      S.state.filters = { query: '', categories: [], minPrice: '', maxPrice: '', district: '', standards: [], sort: 'newest' };
      S.state.catalogLimit = 12;
      renderB02(root);
    });

    root.querySelectorAll('[data-quick-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cid = btn.getAttribute('data-quick-cat');
        S.state.filters.categories = cid ? [cid] : [];
        S.state.catalogLimit = 8;
        renderB02(root);
      });
    });

    const clearBtn = document.getElementById('b02-clear-q');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        S.state.filters.query = '';
        renderB02(root);
      });
    }

    document.getElementById('b02-open-filter').addEventListener('click', function () {
      openFilterSheet(function () { renderB02(root); });
    });

    const sortEl = document.getElementById('b02-sort');
    if (sortEl) {
      sortEl.addEventListener('change', function (e) {
        S.state.filters.sort = e.target.value;
        renderB02(root);
      });
    }

    root.querySelectorAll('[data-chip-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const type = btn.getAttribute('data-chip-type');
        const val = btn.getAttribute('data-chip-val');
        if (type === 'cat') {
          S.state.filters.categories = S.state.filters.categories.filter(function (x) { return x !== val; });
        } else if (type === 'price') {
          S.state.filters.minPrice = '';
          S.state.filters.maxPrice = '';
        } else if (type === 'district') {
          S.state.filters.district = '';
        } else if (type === 'std') {
          S.state.filters.standards = S.state.filters.standards.filter(function (x) { return x !== val; });
        }
        renderB02(root);
      });
    });

    const loadMore = document.getElementById('b02-load-more');
    if (loadMore) {
      loadMore.addEventListener('click', function () {
        S.state.catalogLimit += 6;
        renderB02(root);
      });
    }

    const resetAll = document.getElementById('b02-reset-all');
    if (resetAll) {
      resetAll.addEventListener('click', function () {
        S.state.filters = { query: '', categories: [], minPrice: '', maxPrice: '', district: '', standards: [], sort: 'newest' };
        renderB02(root);
      });
    }

    root.querySelectorAll('.suggest-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.state.filters.query = btn.getAttribute('data-q');
        renderB02(root);
      });
    });

    UI.bindFavoriteButtons(document.getElementById('b02-grid'));
  }

  /* ------------------------------------------------------------------------
     B06: แผ่นแชร์สินค้า (Bottom Sheet)
     ------------------------------------------------------------------------ */
  function openShareSheet(product) {
    const shareUrl = window.location.origin + window.location.pathname + '#b04?id=' + encodeURIComponent(product.id);
    const img = (product.images && product.images[0]) ? product.images[0].src : 'assets/images/prod-fabric.jpg';
    const bodyHtml =
      '<div class="card" style="display:flex; gap:12px; align-items:center; margin-bottom:16px;">' +
        '<img src="' + UI.escapeHtml(img) + '" alt="' + UI.escapeHtml(product.nameTh) + '" style="width:68px; height:68px; object-fit:cover; border-radius:12px;">' +
        '<div>' +
          '<div style="font-weight:700;">' + UI.escapeHtml(UI.productName(product)) + '</div>' +
          '<div style="color:var(--color-primary-text); font-weight:700;">฿' + Number(product.price).toLocaleString('th-TH') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="grid-kpi">' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener noreferrer" href="https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(shareUrl) + '">' + UI.icon('message', 'ui-icon--sm') + ' LINE</a>' +
        '<a class="btn btn-secondary btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareUrl) + '">' + UI.icon('share', 'ui-icon--sm') + ' Facebook</a>' +
        '<button type="button" class="btn btn-primary btn-sm" id="b06-copy-btn">คัดลอกลิงก์</button>' +
      '</div>' +
      '<div class="form-group" style="margin-top:14px; margin-bottom:0;">' +
        '<label for="b06-url-input" class="form-label text-xs">ลิงก์เฉพาะของสินค้า</label>' +
        '<input id="b06-url-input" class="form-control text-sm" type="text" readonly value="' + UI.escapeHtml(shareUrl) + '">' +
      '</div>';

    UI.openModal({ title: 'แชร์สินค้านี้', bodyHtml });

    document.getElementById('b06-copy-btn').addEventListener('click', function () {
      const inp = document.getElementById('b06-url-input');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(function () {});
      } else if (inp) {
        inp.select();
      }
      UI.showToast('คัดลอกลิงก์สินค้าแล้ว');
    });
  }

  /* ------------------------------------------------------------------------
     หน้า 3: Product Details (#b04)
     ------------------------------------------------------------------------ */
  function buildB04Html(product, isShowcase) {
    const producer = S.getProducerById(product.producerId);
    const others = S.getApprovedProducts().filter(function (p) {
      return p.producerId === product.producerId && p.id !== product.id;
    });
    const fav = S.isFavorite(product.id);
    const images = product.images && product.images.length
      ? product.images
      : [{ src: 'assets/images/prod-fabric.jpg', alt: product.nameTh }];
    const hasOrig = product.originalPrice && product.originalPrice > product.price;
    const isOut = product.status === 'out_of_stock';
    const lineHref = producer && producer.showLine
      ? 'https://line.me/R/oaMessage/' + encodeURIComponent(producer.lineId) + '/?' + encodeURIComponent('สวัสดีครับ สอบถามสินค้า: ' + product.nameTh)
      : '#b05?id=' + encodeURIComponent(product.id);
    const telHref = producer && producer.showPhone
      ? 'tel:' + producer.phone.replace(/-/g, '')
      : '#b05?id=' + encodeURIComponent(product.id);

    return (
      '<div class="buyer-shell buyer-shell--wide">' +
        '<div class="row-between" style="margin-bottom:12px;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="' + (isShowcase ? 'sc-b04-back' : 'b04-back') + '">' + UI.icon('arrowLeft', 'ui-icon--sm') + ' กลับ</button>' +
          '<div class="row-wrap">' +
            '<button type="button" class="icon-btn ' + (fav ? 'is-favorited' : '') + '" id="' + (isShowcase ? 'sc-b04-fav' : 'b04-fav-btn') + '" aria-pressed="' + (fav ? 'true' : 'false') + '" aria-label="บันทึกรายการโปรด">' + UI.icon(fav ? 'heartFilled' : 'heart', 'ui-icon--sm') + '</button>' +
            '<button type="button" class="icon-btn" id="' + (isShowcase ? 'sc-b04-share' : 'b04-share-btn') + '" aria-label="แชร์สินค้า">' + UI.icon('share', 'ui-icon--sm') + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="detail-layout">' +
          '<div class="gallery-box">' +
            '<div class="gallery-main">' +
              '<img id="' + (isShowcase ? 'sc-b04-main-img' : 'b04-main-img') + '" src="' + UI.escapeHtml(images[0].src) + '" alt="' + UI.escapeHtml(images[0].alt || product.nameTh) + '">' +
              (images.length > 1 && !isShowcase
                ? '<button type="button" class="icon-btn gallery-nav-btn gallery-nav-btn--prev" id="b04-prev-img" aria-label="ภาพก่อนหน้า">' + UI.icon('chevronLeft', 'ui-icon--sm') + '</button>' +
                  '<button type="button" class="icon-btn gallery-nav-btn gallery-nav-btn--next" id="b04-next-img" aria-label="ภาพถัดไป">' + UI.icon('chevronRight', 'ui-icon--sm') + '</button>'
                : '') +
            '</div>' +
            '<div class="gallery-dots" id="b04-dots">' +
              images.map(function (_, i) {
                return '<button type="button" class="gallery-dot ' + (i === 0 ? 'is-active' : '') + '" data-dot="' + i + '" aria-label="ภาพที่ ' + (i + 1) + '"></button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="stack">' +
            '<div class="card">' +
              '<div class="row-between" style="align-items:flex-start; margin-bottom:6px;">' +
                '<span class="verified-pill">' + UI.icon('shieldCheck', 'ui-icon--sm') + ' ' + UI.escapeHtml(S.t('verifiedAdmin')) + '</span>' +
                UI.renderStatusBadge(product.status) +
              '</div>' +
              '<h1 class="page-title" style="margin:8px 0 4px; font-size:1.35rem;">' + UI.escapeHtml(product.nameTh) + '</h1>' +
              (product.nameEn ? '<p class="text-muted text-sm" style="margin:0 0 8px;">' + UI.escapeHtml(product.nameEn) + '</p>' : '') +
              '<div class="detail-price-row">' +
                '<div>' +
                  '<span class="detail-price">฿' + Number(product.price).toLocaleString('th-TH') + '</span>' +
                  (hasOrig ? '<span class="detail-original-price">฿' + Number(product.originalPrice).toLocaleString('th-TH') + '</span>' : '') +
                '</div>' +
              '</div>' +
              (product.status === 'preorder' && product.preorderDays
                ? '<p class="text-sm" style="margin:4px 0 8px; color:var(--color-warning); font-weight:600;">ระยะเวลาจัดทำ: ' + UI.escapeHtml(product.preorderDays) + '</p>'
                : '') +
              '<p class="text-sm" style="margin:6px 0 0;"><strong>รายละเอียดขนาด/ปริมาณ:</strong> ' + UI.escapeHtml(product.sizeWeight || '-') + '</p>' +
              '<div class="row-wrap" style="margin-top:10px;">' +
                (product.standards.length
                  ? product.standards.map(function (s) { return '<span class="std-badge">' + UI.icon('award', 'ui-icon--sm') + ' ' + UI.escapeHtml(s) + '</span>'; }).join('')
                  : '') +
              '</div>' +
            '</div>' +

            (isOut
              ? '<div class="card card--danger">' +
                  '<strong>สินค้าหมดชั่วคราว</strong>' +
                  '<p class="text-sm" style="margin:4px 0 10px;">ขออภัย สินค้านี้หมดชั่วคราว สามารถเลือกชมสินค้าอื่นจากกลุ่มชุมชนเดียวกันได้</p>' +
                  '<a href="#b09?id=' + encodeURIComponent(product.producerId) + '" class="btn btn-primary btn-block">ดูสินค้าอื่นของกลุ่มนี้</a>' +
                '</div>'
              : '') +

            '<div class="story-highlight-card">' +
              '<div style="display:flex; align-items:center; gap:8px; font-weight:700; margin-bottom:8px; color:var(--color-text);">' +
                '<span style="color:var(--color-primary);">' + UI.icon('leaf') + '</span>' +
                '<span>เรื่องราวและภูมิปัญญาของผู้ผลิต</span>' +
              '</div>' +
              '<p class="text-sm" style="margin:0; line-height:1.65;">' + UI.escapeHtml(S.state.lang === 'en' && product.storyEn ? product.storyEn : product.storyTh) + '</p>' +
            '</div>' +

            '<div class="accordion">' +
              '<div class="accordion__item">' +
                '<button type="button" class="accordion__trigger" aria-expanded="true" data-acc="ing"><span>รายละเอียดวัตถุดิบ / วัสดุธรรมชาติ</span>' + UI.icon('chevronDown', 'ui-icon--sm') + '</button>' +
                '<div class="accordion__panel" id="acc-ing"><p style="margin:0;">' + UI.escapeHtml(product.ingredientsTh || '-') + '</p></div>' +
              '</div>' +
              '<div class="accordion__item">' +
                '<button type="button" class="accordion__trigger" aria-expanded="false" data-acc="storage"><span>การดูแลและวิธีเก็บรักษา</span>' + UI.icon('chevronDown', 'ui-icon--sm') + '</button>' +
                '<div class="accordion__panel" id="acc-storage" hidden><p style="margin:0;">' + UI.escapeHtml(product.storageTh || '-') + '</p></div>' +
              '</div>' +
            '</div>' +

            (producer
              ? '<div class="card">' +
                  '<div class="row-between">' +
                    '<div class="row-wrap" style="flex-wrap:nowrap;">' +
                      '<img class="avatar-circle" loading="lazy" src="' + UI.escapeHtml(producer.logo) + '" alt="โลโก้ ' + UI.escapeHtml(producer.nameTh) + '">' +
                      '<div>' +
                        '<div style="font-weight:700; font-size:0.95rem;">' + UI.escapeHtml(UI.producerName(producer)) + '</div>' +
                        '<div class="text-xs text-muted" style="display:flex; align-items:center; gap:4px; margin-top:2px;">' + UI.icon('mapPin', 'ui-icon--sm') + ' ' + UI.escapeHtml(producer.district) + '</div>' +
                      '</div>' +
                    '</div>' +
                    '<a href="#b09?id=' + encodeURIComponent(producer.id) + '" class="btn btn-secondary btn-sm">ดูโปรไฟล์</a>' +
                  '</div>' +
                '</div>'
              : '') +

            '<div class="card" style="background:var(--color-surface-alt);">' +
              '<div style="font-weight:700; font-size:0.9rem; margin-bottom:10px;">ช่องทางสอบถามและสั่งซื้อกับผู้ผลิต</div>' +
              '<div class="stack" style="gap:8px;">' +
                '<a class="btn btn-primary btn-block" href="#b05?id=' + encodeURIComponent(product.id) + '">' + UI.icon('message', 'ui-icon--sm') + ' สอบถามสั่งซื้อ</a>' +
                '<div class="grid-2" style="gap:8px;">' +
                  '<a class="btn btn-line btn-sm" ' + (producer && producer.showLine && !isOut ? 'href="' + lineHref + '" target="_blank" rel="noopener noreferrer"' : 'href="#b05?id=' + encodeURIComponent(product.id) + '"') + '>' + UI.icon('message', 'ui-icon--sm') + ' ติดต่อ LINE</a>' +
                  '<a class="btn btn-secondary btn-sm" ' + (producer && producer.showPhone && !isOut ? 'href="' + telHref + '"' : 'href="#b05?id=' + encodeURIComponent(product.id) + '"') + '>' + UI.icon('phone', 'ui-icon--sm') + ' โทรศัพท์</a>' +
                '</div>' +
              '</div>' +
            '</div>' +

            (!isShowcase
              ? '<div><a href="#b07?id=' + encodeURIComponent(product.id) + '" class="btn btn-ghost btn-sm" style="color:var(--color-danger);">' + UI.icon('flag', 'ui-icon--sm') + ' รายงานเนื้อหาไม่เหมาะสม</a></div>'
              : '') +
          '</div>' +
        '</div>' +

        (!isShowcase && others.length
          ? '<div class="section-header"><h2 class="section-title">สินค้าอื่นจากกลุ่มชุมชนนี้</h2></div>' +
            '<div class="grid-2" id="b04-others">' + others.map(function (p) { return UI.renderProductCard(p, { showOriginalPrice: true }); }).join('') + '</div>'
          : '') +
      '</div>'
    );
  }

  function renderB04(root, params, stickyRoot) {
    const id = params.get('id') || ((S.state.products[0] && S.state.products[0].id) || '1');
    const product = S.getProductById(id) || S.state.products[0];
    const producer = S.getProducerById(product.producerId);
    const images = product.images && product.images.length
      ? product.images
      : [{ src: 'assets/images/prod-fabric.jpg', alt: product.nameTh }];
    let imgIdx = 0;

    root.innerHTML = buildB04Html(product, false);

    // Sticky Contact Bar
    const isOut = product.status === 'out_of_stock';
    const lineHref = producer && producer.showLine
      ? 'https://line.me/R/oaMessage/' + encodeURIComponent(producer.lineId) + '/?' + encodeURIComponent('สวัสดีครับ สอบถามสินค้า: ' + product.nameTh)
      : '#';
    const telHref = producer && producer.showPhone ? 'tel:' + producer.phone.replace(/-/g, '') : '#';

    stickyRoot.hidden = false;
    stickyRoot.innerHTML =
      '<div class="sticky-contact-grid">' +
        '<a class="btn ' + (isOut ? 'btn-secondary' : 'btn-line') + ' btn-sm" ' +
          (producer && producer.showLine && !isOut ? 'href="' + lineHref + '" target="_blank" rel="noopener noreferrer"' : 'href="#b05?id=' + encodeURIComponent(product.id) + '"') +
          (isOut ? ' style="opacity:0.65;"' : '') + '>' + UI.icon('message', 'ui-icon--sm') + ' LINE</a>' +
        '<a class="btn btn-secondary btn-sm" ' +
          (producer && producer.showPhone && !isOut ? 'href="' + telHref + '"' : 'href="#b05?id=' + encodeURIComponent(product.id) + '"') +
          (isOut ? ' style="opacity:0.65;"' : '') + '>' + UI.icon('phone', 'ui-icon--sm') + ' โทร</a>' +
        '<a class="btn ' + (isOut ? 'btn-secondary' : 'btn-primary') + ' btn-sm" href="#b05?id=' + encodeURIComponent(product.id) + '">' + UI.icon('message', 'ui-icon--sm') + ' สอบถามสั่งซื้อ</a>' +
      '</div>';

    // Gallery interactions
    function showImg(next) {
      imgIdx = (next + images.length) % images.length;
      const mainImg = document.getElementById('b04-main-img');
      mainImg.src = images[imgIdx].src;
      mainImg.alt = images[imgIdx].alt || product.nameTh;
      root.querySelectorAll('.gallery-dot').forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === imgIdx);
      });
    }
    const prevBtn = document.getElementById('b04-prev-img');
    const nextBtn = document.getElementById('b04-next-img');
    if (prevBtn) prevBtn.addEventListener('click', function () { showImg(imgIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showImg(imgIdx + 1); });
    root.querySelectorAll('.gallery-dot').forEach(function (dot) {
      dot.addEventListener('click', function () { showImg(Number(dot.getAttribute('data-dot'))); });
    });

    // Accordions
    root.querySelectorAll('.accordion__trigger').forEach(function (trg) {
      trg.addEventListener('click', function () {
        const key = trg.getAttribute('data-acc');
        const panel = document.getElementById('acc-' + key);
        const expanded = trg.getAttribute('aria-expanded') === 'true';
        trg.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        panel.hidden = expanded;
      });
    });

    document.getElementById('b04-back').addEventListener('click', function () {
      if (window.history.length > 1) window.history.back();
      else S.navigate('b02');
    });

    const favBtn = document.getElementById('b04-fav-btn');
    favBtn.addEventListener('click', function () {
      const added = S.toggleFavorite(product.id);
      favBtn.classList.toggle('is-favorited', added);
      favBtn.setAttribute('aria-pressed', added ? 'true' : 'false');
      favBtn.innerHTML = UI.icon(added ? 'heartFilled' : 'heart', 'ui-icon--sm');
      UI.showToast(added ? 'บันทึกในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว');
    });

    document.getElementById('b04-share-btn').addEventListener('click', function () {
      openShareSheet(product);
    });

    UI.bindFavoriteButtons(document.getElementById('b04-others'));
  }

  /* ------------------------------------------------------------------------
     หน้า 4: Order Inquiry (#b05)
     ------------------------------------------------------------------------ */
  function buildB05Html(product, isShowcase) {
    const producer = S.getProducerById(product.producerId);
    const cover = (product.images && product.images[0]) ? product.images[0].src : 'assets/images/prod-fabric.jpg';
    const prefill = isShowcase ? { buyerName: 'คุณพิมพ์ชนก สุขใจ', contact: '089-456-7890', qty: 5, targetDate: '2026-12-20', message: 'สนใจสั่งเป็นชุดของฝากปีใหม่ รบกวนแจ้งรายละเอียดการจัดส่งค่ะ' } : {};

    return (
      '<div class="buyer-shell">' +
        '<div class="row-between" style="margin-bottom:12px;">' +
          '<a href="#b04?id=' + encodeURIComponent(product.id) + '" class="btn btn-secondary btn-sm">' + UI.icon('arrowLeft', 'ui-icon--sm') + ' กลับหน้ารายละเอียด</a>' +
        '</div>' +
        '<h1 class="page-title" style="margin-bottom:4px;">สอบถามสั่งซื้อสินค้า</h1>' +
        '<p class="text-sm text-muted" style="margin:0 0 14px;">ส่งรายละเอียดความต้องการถึงผู้ผลิตโดยตรง</p>' +

        '<div class="selected-product-card">' +
          '<img class="selected-product-card__img" src="' + UI.escapeHtml(cover) + '" alt="' + UI.escapeHtml(product.nameTh) + '">' +
          '<div style="min-width:0; flex:1;">' +
            '<div style="font-weight:700; font-size:0.95rem; line-height:1.35;">' + UI.escapeHtml(UI.productName(product)) + '</div>' +
            '<div style="color:var(--color-primary-text); font-weight:700; font-size:1.05rem; margin:2px 0;">฿' + Number(product.price).toLocaleString('th-TH') + '</div>' +
            '<div class="text-xs text-muted">กลุ่มผู้ผลิต: ' + UI.escapeHtml(UI.producerName(producer)) + '</div>' +
          '</div>' +
        '</div>' +

        '<form class="card" id="' + (isShowcase ? 'sc-b05-form' : 'b05-form') + '" action="inquiry-handler.php" method="POST" novalidate>' +
          '<input type="hidden" name="productId" value="' + UI.escapeHtml(product.id) + '">' +
          '<input type="hidden" name="qty" id="' + (isShowcase ? 'sc-b05-qty-input' : 'b05-qty-input') + '" value="' + (prefill.qty || 2) + '">' +
          '<div class="form-group">' +
            '<label class="form-label" for="' + (isShowcase ? 'sc-b05-name' : 'b05-name') + '">ชื่อผู้ซื้อ <span class="form-required">*</span></label>' +
            '<input class="form-control" id="' + (isShowcase ? 'sc-b05-name' : 'b05-name') + '" name="buyerName" type="text" required maxlength="100" value="' + UI.escapeHtml(prefill.buyerName || '') + '" placeholder="เช่น คุณสมชาย ใจดี">' +
            '<div class="form-error" data-error-for="buyerName" hidden></div>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label" for="' + (isShowcase ? 'sc-b05-contact' : 'b05-contact') + '">เบอร์โทรศัพท์ หรือ LINE ID <span class="form-required">*</span></label>' +
            '<input class="form-control" id="' + (isShowcase ? 'sc-b05-contact' : 'b05-contact') + '" name="contact" type="text" required maxlength="100" value="' + UI.escapeHtml(prefill.contact || '') + '" placeholder="เช่น 081-234-5678 หรือ @somchai">' +
            '<span class="form-help">ระบุเบอร์โทรไทย 9–10 หลัก หรือ LINE ID เพื่อให้ผู้ผลิตติดต่อกลับ</span>' +
            '<div class="form-error" data-error-for="contact" hidden></div>' +
          '</div>' +

          '<div class="form-group">' +
            '<span class="form-label">จำนวนสินค้าที่ต้องการ</span>' +
            '<div class="row-between">' +
              '<div class="qty-stepper">' +
                '<button type="button" class="qty-stepper__btn" id="' + (isShowcase ? 'sc-b05-minus' : 'b05-qty-minus') + '" aria-label="ลดจำนวน">−</button>' +
                '<span class="qty-stepper__val" id="' + (isShowcase ? 'sc-b05-qty' : 'b05-qty-val') + '">' + (prefill.qty || 2) + '</span>' +
                '<button type="button" class="qty-stepper__btn" id="' + (isShowcase ? 'sc-b05-plus' : 'b05-qty-plus') + '" aria-label="เพิ่มจำนวน">+</button>' +
              '</div>' +
              '<div class="text-sm text-muted">ประมาณการ: <strong id="b05-est-total" style="color:var(--color-primary-text);">฿' + Number(product.price * (prefill.qty || 2)).toLocaleString('th-TH') + '</strong></div>' +
            '</div>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label" for="' + (isShowcase ? 'sc-b05-date' : 'b05-date') + '">วันที่ต้องการรับสินค้า</label>' +
            '<input class="form-control" id="' + (isShowcase ? 'sc-b05-date' : 'b05-date') + '" name="targetDate" type="date" value="' + UI.escapeHtml(prefill.targetDate || '') + '">' +
            '<div class="form-error" data-error-for="targetDate" hidden></div>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="form-label" for="' + (isShowcase ? 'sc-b05-msg' : 'b05-msg') + '">ข้อความถึงผู้ผลิต</label>' +
            '<textarea class="form-textarea" id="' + (isShowcase ? 'sc-b05-msg' : 'b05-msg') + '" name="message" maxlength="1000" placeholder="ระบุรายละเอียดเพิ่มเติม เช่น ต้องการห่อของขวัญ หรือสอบถามราคาส่ง">' + UI.escapeHtml(prefill.message || '') + '</textarea>' +
          '</div>' +

          '<div class="form-group">' +
            '<label class="check-option">' +
              '<input type="checkbox" name="pdpa" value="1" id="' + (isShowcase ? 'sc-b05-pdpa' : 'b05-pdpa') + '" ' + (isShowcase ? 'checked' : '') + '>' +
              '<span class="text-sm">ยินยอมให้ผู้ผลิตใช้ข้อมูลส่วนบุคคลนี้เพื่อติดต่อกลับตามนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA) <span class="form-required">*</span></span>' +
            '</label>' +
            '<div class="form-error" data-error-for="pdpa" hidden></div>' +
          '</div>' +

          '<button type="submit" class="btn btn-primary btn-lg btn-block">' + UI.icon('message', 'ui-icon--sm') + ' ส่งข้อความ</button>' +
        '</form>' +
      '</div>'
    );
  }

  function renderB05(root, params) {
    const id = params.get('id') || ((S.state.products[0] && S.state.products[0].id) || '1');
    const product = S.getProductById(id) || S.state.products[0];
    const producer = S.getProducerById(product.producerId);
    let qty = 2;

    root.innerHTML = buildB05Html(product, false);

    function syncQty() {
      document.getElementById('b05-qty-val').textContent = qty;
      const qtyInput = document.getElementById('b05-qty-input');
      if (qtyInput) qtyInput.value = qty;
      const est = document.getElementById('b05-est-total');
      if (est) est.textContent = '฿' + Number(product.price * qty).toLocaleString('th-TH');
    }

    document.getElementById('b05-qty-minus').addEventListener('click', function () {
      if (qty > 1) qty -= 1;
      syncQty();
    });
    document.getElementById('b05-qty-plus').addEventListener('click', function () {
      if (qty < 9999) qty += 1;
      syncQty();
    });

    const form = document.getElementById('b05-form');
    form.addEventListener('submit', function (e) {
      V.clearFormErrors(form);
      let valid = true;

      const nameVal = form.buyerName.value.trim();
      const contactVal = form.contact.value.trim();
      const dateVal = form.targetDate.value;

      if (nameVal.length < 2) {
        V.setFieldError(form, 'buyerName', 'กรุณากรอกชื่อของคุณอย่างน้อย 2 ตัวอักษร');
        valid = false;
      }
      if (!V.isValidThaiPhoneOrLine(contactVal)) {
        V.setFieldError(form, 'contact', 'กรุณากรอกเบอร์โทรไทย (เช่น 0812345678) หรือ LINE ID ที่ถูกต้อง');
        valid = false;
      }
      if (dateVal) {
        const today = new Date().toISOString().slice(0, 10);
        if (dateVal < today) {
          V.setFieldError(form, 'targetDate', 'วันที่ต้องการรับสินค้าต้องไม่เป็นวันที่ผ่านมาแล้ว');
          valid = false;
        }
      }
      if (!form.pdpa.checked) {
        V.setFieldError(form, 'pdpa', 'กรุณายอมรับเงื่อนไข PDPA ก่อนส่งข้อความ');
        valid = false;
      }

      if (!valid) {
        e.preventDefault();
        V.focusFirstInvalid(form);
        return;
      }

      // หากเปิดผ่าน file:// โดยไม่ผ่านเซิร์ฟเวอร์ PHP ให้ทำงานโหมดตัวอย่างเดิม
      if (window.location.protocol === 'file:') {
        e.preventDefault();
        S.state.lastInquiry = {
          productId: product.id,
          productName: UI.productName(product),
          productPrice: product.price,
          productImage: (product.images && product.images[0]) ? product.images[0].src : 'assets/images/prod-fabric.jpg',
          producerName: UI.producerName(producer),
          buyerName: nameVal,
          contact: contactVal,
          qty: qty,
          targetDate: dateVal,
          message: form.message.value.trim()
        };
        S.navigate('b05-success', { id: product.id });
      }
      // หากเปิดผ่าน XAMPP (http://localhost/...) เบราว์เซอร์จะส่ง POST ไปที่ inquiry-handler.php โดยอัตโนมัติ
    });
  }

  /* ------------------------------------------------------------------------
     หน้า 5: Success Page (#b05-success)
     ------------------------------------------------------------------------ */
  function buildSuccessHtml(summary) {
    return (
      '<div class="buyer-shell">' +
        '<section class="success-hero" aria-labelledby="success-title">' +
          '<div class="success-pill">ส่งสำเร็จ</div>' +
          '<div class="success-check-circle" aria-hidden="true">' +
            UI.icon('check', 'ui-icon--xl') +
          '</div>' +
          '<h1 class="page-title" id="success-title" style="margin-bottom:6px; font-size:1.5rem;">ส่งข้อความแล้ว</h1>' +
          '<p class="text-sm text-muted" style="margin:0; max-width:340px; margin-inline:auto; line-height:1.6;">' +
            'ผู้ผลิตจะติดต่อกลับทางช่องทางที่ให้ไว้' +
            (summary.contact ? ' (<strong>' + UI.escapeHtml(summary.contact) + '</strong>)' : '') +
            ' โดยเร็วที่สุด' +
          '</p>' +

          '<div class="success-summary-card">' +
            '<div style="font-weight:700; font-size:0.9rem; margin-bottom:10px; color:var(--color-primary-text);">สรุปรายการสอบถาม</div>' +
            '<div style="display:flex; gap:12px; align-items:center; padding-bottom:10px; border-bottom:1px solid var(--color-border);">' +
              '<img src="' + UI.escapeHtml(summary.productImage) + '" alt="' + UI.escapeHtml(summary.productName) + '" style="width:56px; height:56px; border-radius:12px; object-fit:cover;">' +
              '<div style="min-width:0;">' +
                '<div style="font-weight:700; font-size:0.9rem;">' + UI.escapeHtml(summary.productName) + '</div>' +
                '<div style="color:var(--color-primary-text); font-weight:700; font-size:0.9rem;">฿' + Number(summary.productPrice).toLocaleString('th-TH') + ' / ชิ้น</div>' +
              '</div>' +
            '</div>' +
            '<div class="success-summary-row">' +
              '<span class="text-muted">จำนวน</span>' +
              '<strong>' + summary.qty + ' ชิ้น (รวมประมาณ ฿' + Number(summary.productPrice * summary.qty).toLocaleString('th-TH') + ')</strong>' +
            '</div>' +
            '<div class="success-summary-row">' +
              '<span class="text-muted">กลุ่มผู้ผลิต</span>' +
              '<strong style="text-align:right;">' + UI.escapeHtml(summary.producerName) + '</strong>' +
            '</div>' +
            (summary.targetDate
              ? '<div class="success-summary-row"><span class="text-muted">วันที่ต้องการ</span><strong>' + UI.escapeHtml(summary.targetDate) + '</strong></div>'
              : '') +
          '</div>' +

          '<div class="grid-2" style="margin-top:20px;">' +
            '<a href="#b04?id=' + encodeURIComponent(summary.productId) + '" class="btn btn-secondary btn-block">' + UI.icon('arrowLeft', 'ui-icon--sm') + ' ย้อนกลับ</a>' +
            '<a href="#b01" class="btn btn-primary btn-block">' + UI.icon('check', 'ui-icon--sm') + ' เสร็จสิ้น</a>' +
          '</div>' +

          '<p class="text-xs text-muted" style="margin:14px 0 0;">โหมดตัวอย่าง (Frontend Demo) — ข้อมูลจำลองสำหรับแสดงผล UX/UI</p>' +
        '</section>' +
      '</div>'
    );
  }

  function renderB05Success(root, params) {
    const id = params.get('id') || ((S.state.products[0] && S.state.products[0].id) || '1');
    const product = S.getProductById(id) || S.state.products[0];
    const producer = S.getProducerById(product.producerId);

    const summary = S.state.lastInquiry && S.state.lastInquiry.productId === product.id
      ? S.state.lastInquiry
      : {
          productId: product.id,
          productName: UI.productName(product),
          productPrice: product.price,
          productImage: (product.images && product.images[0]) ? product.images[0].src : 'assets/images/prod-fabric.jpg',
          producerName: UI.producerName(producer),
          buyerName: 'คุณพิมพ์ชนก สุขใจ',
          contact: '089-456-7890',
          qty: 5,
          targetDate: '2026-12-20'
        };

    root.innerHTML = buildSuccessHtml(summary);
  }

  /* ------------------------------------------------------------------------
     ชุดหน้าจอทั้ง 5 หน้าในชุดเดียวกัน (#showcase)
     ------------------------------------------------------------------------ */
  function renderShowcase(root) {
    const sampleProduct = S.getProductById('1') || S.state.products[0];
    const sampleProducer = S.getProducerById(sampleProduct.producerId);
    const sampleSummary = {
      productId: sampleProduct.id,
      productName: UI.productName(sampleProduct),
      productPrice: sampleProduct.price,
      productImage: sampleProduct.images[0].src,
      producerName: UI.producerName(sampleProducer),
      contact: '089-456-7890',
      qty: 5,
      targetDate: '2026-12-20'
    };

    const swatches = [
      { hex: '#8EAD16', name: 'Primary เขียวมะกอก' },
      { hex: '#A9C52D', name: 'Secondary เขียวไลม์' },
      { hex: '#F4F8ED', name: 'Bg ขาวอมเขียว' },
      { hex: '#FFFFFF', name: 'Surface สีขาว' },
      { hex: '#E5EED5', name: 'Accent เขียวพาสเทล' },
      { hex: '#463F2D', name: 'Text น้ำตาลเข้ม' }
    ];

    root.innerHTML =
      '<section class="showcase-header">' +
        '<div class="row-between" style="flex-wrap:wrap;">' +
          '<div>' +
            '<div class="home-tagline-bar">' + UI.icon('leaf', 'ui-icon--sm') + ' Modern Minimal + Natural &amp; Organic + Local Craft Design</div>' +
            '<h1 class="page-title" style="margin-bottom:4px;">ชุดออกแบบ UX/UI ครบทั้ง 5 หน้าจอ</h1>' +
            '<p class="text-sm text-muted" style="margin:0;">ฟอนต์ Prompt / Sarabun · การ์ดและปุ่มมุมมน · เงาบาง ๆ · กริดสินค้า 2 คอลัมน์ · Mobile First</p>' +
          '</div>' +
          '<a href="#b01" class="btn btn-primary btn-sm">เปิดใช้งานโหมดโต้ตอบเต็มจอ</a>' +
        '</div>' +
        '<div class="palette-swatches">' +
          swatches.map(function (sw) {
            return (
              '<div class="swatch-item">' +
                '<span class="swatch-dot" style="background:' + sw.hex + ';"></span>' +
                '<div>' +
                  '<div style="font-weight:700;">' + sw.hex + '</div>' +
                  '<div style="color:var(--color-text-muted); font-size:0.7rem;">' + sw.name + '</div>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</section>' +

      '<div class="showcase-grid">' +
        '<article class="phone-frame">' +
          '<div class="phone-frame__bar"><span>หน้า 1: Home Page</span><a href="#b01" class="phone-frame__tag">เปิดหน้านี้</a></div>' +
          '<div class="phone-frame__body">' + buildB01Html(true) + '</div>' +
        '</article>' +

        '<article class="phone-frame">' +
          '<div class="phone-frame__bar"><span>หน้า 2: Search Results</span><a href="#b02" class="phone-frame__tag">เปิดหน้านี้</a></div>' +
          '<div class="phone-frame__body">' + buildB02Html(true) + '</div>' +
        '</article>' +

        '<article class="phone-frame">' +
          '<div class="phone-frame__bar"><span>หน้า 3: Product Details</span><a href="#b04?id=p1" class="phone-frame__tag">เปิดหน้านี้</a></div>' +
          '<div class="phone-frame__body">' + buildB04Html(sampleProduct, true) + '</div>' +
        '</article>' +

        '<article class="phone-frame">' +
          '<div class="phone-frame__bar"><span>หน้า 4: Order Inquiry</span><a href="#b05?id=p1" class="phone-frame__tag">เปิดหน้านี้</a></div>' +
          '<div class="phone-frame__body">' + buildB05Html(sampleProduct, true) + '</div>' +
        '</article>' +

        '<article class="phone-frame">' +
          '<div class="phone-frame__bar"><span>หน้า 5: Success Page</span><a href="#b05-success?id=p1" class="phone-frame__tag">เปิดหน้านี้</a></div>' +
          '<div class="phone-frame__body">' + buildSuccessHtml(sampleSummary) + '</div>' +
        '</article>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     B07: รายงานเนื้อหาไม่เหมาะสม
     ------------------------------------------------------------------------ */
  function renderB07(root, params) {
    const id = params.get('id') || ((S.state.products[0] && S.state.products[0].id) || '1');
    const product = S.getProductById(id) || S.state.products[0];

    root.innerHTML =
      '<div class="buyer-shell">' +
        '<div style="margin-bottom:12px;">' +
          '<a href="#b04?id=' + encodeURIComponent(product.id) + '" class="btn btn-secondary btn-sm">' + UI.icon('arrowLeft', 'ui-icon--sm') + ' กลับหน้ารายละเอียด</a>' +
        '</div>' +
        '<h1 class="page-title">รายงานเนื้อหาไม่เหมาะสม</h1>' +
        '<p class="text-muted text-sm">สินค้าที่รายงาน: <strong>' + UI.escapeHtml(product.nameTh) + '</strong></p>' +

        '<div id="b07-wrap">' +
          '<form class="card" id="b07-form" novalidate>' +
            '<div class="form-group">' +
              '<span class="form-label">เหตุผลในการรายงาน <span class="form-required">*</span></span>' +
              '<div class="stack" style="gap:8px;">' +
                '<label class="check-option"><input type="radio" name="reason" value="ข้อมูลไม่ตรงความจริง"> <span>ข้อมูลไม่ตรงความจริง</span></label>' +
                '<label class="check-option"><input type="radio" name="reason" value="ภาพไม่เหมาะสม/ละเมิดลิขสิทธิ์"> <span>ภาพไม่เหมาะสม / ละเมิดลิขสิทธิ์</span></label>' +
                '<label class="check-option"><input type="radio" name="reason" value="อื่น ๆ"> <span>อื่น ๆ (โปรดระบุรายละเอียด)</span></label>' +
              '</div>' +
              '<div class="form-error" data-error-for="reason" hidden></div>' +
            '</div>' +

            '<div class="form-group">' +
              '<label class="form-label" for="b07-detail">รายละเอียดเพิ่มเติม</label>' +
              '<textarea class="form-textarea" id="b07-detail" name="detail" placeholder="อธิบายสิ่งที่พบเพื่อให้เจ้าหน้าที่ตรวจสอบได้เร็วขึ้น"></textarea>' +
              '<div class="form-error" data-error-for="detail" hidden></div>' +
            '</div>' +

            '<button type="submit" class="btn btn-danger btn-block">ส่งรายงาน (โหมดตัวอย่าง)</button>' +
          '</form>' +
        '</div>' +
      '</div>';

    const form = document.getElementById('b07-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      V.clearFormErrors(form);
      const checked = form.querySelector('input[name="reason"]:checked');
      const detail = form.detail.value.trim();
      let valid = true;

      if (!checked) {
        V.setFieldError(form, 'reason', 'กรุณาเลือกเหตุผลอย่างน้อย 1 ข้อ');
        valid = false;
      }
      if (checked && checked.value === 'อื่น ๆ' && detail.length < 5) {
        V.setFieldError(form, 'detail', 'กรุณาระบุรายละเอียดอย่างน้อย 5 ตัวอักษรเมื่อเลือก "อื่น ๆ"');
        valid = false;
      }
      if (!valid) return;

      document.getElementById('b07-wrap').innerHTML =
        '<div class="card stack">' +
          UI.renderDemoAlert(
            'ตรวจสอบฟอร์มรายงานเรียบร้อยแล้ว (ตัวอย่างหน้าจอ Demo)',
            'ในระบบจริงรายงานนี้จะส่งเข้าคิว Admin แต่ในเวอร์ชัน Frontend Prototype ยังไม่มีการบันทึกลงฐานข้อมูล'
          ) +
          '<a href="#b04?id=' + encodeURIComponent(product.id) + '" class="btn btn-primary">กลับไปดูสินค้า</a>' +
        '</div>';
    });
  }

  /* ------------------------------------------------------------------------
     B08: รายชื่อผู้ผลิต/ชุมชน
     ------------------------------------------------------------------------ */
  function renderB08(root) {
    let districtFilter = '';
    function paint() {
      const list = S.state.producers.filter(function (pr) {
        return !districtFilter || pr.district === districtFilter;
      });
      root.innerHTML =
        '<div class="buyer-shell buyer-shell--wide">' +
          '<h1 class="page-title">ผู้ผลิตและกลุ่มชุมชน</h1>' +
          '<div class="form-group">' +
            '<label class="form-label" for="b08-dist">กรองตามอำเภอ / พื้นที่</label>' +
            '<select id="b08-dist" class="form-select">' +
              '<option value="">ทุกพื้นที่</option>' +
              (S.state.districts && S.state.districts.length ? S.state.districts : D.DISTRICTS).map(function (d) {
                return '<option value="' + UI.escapeHtml(d) + '" ' + (districtFilter === d ? 'selected' : '') + '>' + UI.escapeHtml(d) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="grid-cards">' +
            list.map(function (pr) {
              const count = S.getApprovedProducts().filter(function (p) { return p.producerId === pr.id; }).length;
              return (
                '<article class="card stack">' +
                  '<div class="row-wrap" style="flex-wrap:nowrap;">' +
                    '<img class="avatar-circle" loading="lazy" src="' + UI.escapeHtml(pr.logo) + '" alt="โลโก้ ' + UI.escapeHtml(pr.nameTh) + '">' +
                    '<div>' +
                      '<h2 style="margin:0; font-size:1.05rem;">' + UI.escapeHtml(UI.producerName(pr)) + '</h2>' +
                      '<div class="text-xs text-muted" style="display:flex; align-items:center; gap:4px; margin-top:2px;">' + UI.icon('mapPin', 'ui-icon--sm') + ' ' + UI.escapeHtml(pr.district) + ' · สินค้า ' + count + ' รายการ</div>' +
                    '</div>' +
                  '</div>' +
                  '<p class="text-sm" style="margin:0;">' + UI.escapeHtml(S.state.lang === 'en' && pr.storyEn ? pr.storyEn : pr.storyTh) + '</p>' +
                  '<a href="#b09?id=' + encodeURIComponent(pr.id) + '" class="btn btn-secondary btn-sm">ดูโปรไฟล์และสินค้าทั้งหมด ' + UI.icon('arrowRight', 'ui-icon--sm') + '</a>' +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</div>';

      document.getElementById('b08-dist').addEventListener('change', function (e) {
        districtFilter = e.target.value;
        paint();
      });
    }
    paint();
  }

  /* ------------------------------------------------------------------------
     B09: โปรไฟล์ผู้ผลิต
     ------------------------------------------------------------------------ */
  function renderB09(root, params) {
    const id = params.get('id') || ((S.state.producers[0] && S.state.producers[0].id) || '1');
    const producer = S.getProducerById(id) || S.state.producers[0];
    const products = S.getApprovedProducts().filter(function (p) { return p.producerId === producer.id; });
    let expandedStory = false;

    root.innerHTML =
      '<div class="buyer-shell">' +
        '<div class="row-between" style="margin-bottom:12px;">' +
          '<a href="#b08" class="btn btn-secondary btn-sm">' + UI.icon('arrowLeft', 'ui-icon--sm') + ' รายชื่อผู้ผลิต</a>' +
        '</div>' +

        '<div class="cover-banner">' +
          '<img src="' + UI.escapeHtml(producer.cover) + '" alt="ภาพปก ' + UI.escapeHtml(producer.nameTh) + '">' +
        '</div>' +

        '<div class="card" style="margin-top:-24px; position:relative; z-index:2;">' +
          '<div class="row-wrap" style="flex-wrap:nowrap; align-items:center;">' +
            '<img class="avatar-circle" style="width:60px; height:60px;" src="' + UI.escapeHtml(producer.logo) + '" alt="โลโก้ ' + UI.escapeHtml(producer.nameTh) + '">' +
            '<div>' +
              '<h1 class="page-title" style="margin:0; font-size:1.25rem;">' + UI.escapeHtml(UI.producerName(producer)) + '</h1>' +
              '<span class="verified-pill" style="margin-top:6px;">' + UI.icon('shieldCheck', 'ui-icon--sm') + ' ' + UI.escapeHtml(S.t('verifiedProducer')) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="story-highlight-card" style="margin-top:14px;">' +
          '<h2 style="margin:0 0 8px; font-size:1.05rem;">เรื่องราวและภูมิปัญญาของกลุ่ม</h2>' +
          '<p id="b09-story" class="text-sm" style="margin:0;">' + UI.escapeHtml((S.state.lang === 'en' && producer.storyEn ? producer.storyEn : producer.storyTh).slice(0, 95)) + '...</p>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="b09-read-more" style="margin-top:6px;">อ่านต่อ</button>' +
        '</div>' +

        '<div class="map-preview" style="margin-top:14px;">' +
          '<div style="display:flex; align-items:center; gap:6px;">' + UI.icon('mapPin', 'ui-icon--sm') + ' <strong>ที่ตั้งกลุ่ม:</strong> ' + UI.escapeHtml(producer.showExactAddress ? producer.addressDetail : producer.district + ' (ซ่อนบ้านเลขที่ตาม PDPA)') + '</div>' +
          '<div class="text-xs text-muted">พิกัด: ' + producer.lat + ', ' + producer.lng + '</div>' +
          '<a class="btn btn-secondary btn-sm" style="width:fit-content;" target="_blank" rel="noopener noreferrer" href="https://maps.google.com/?q=' + producer.lat + ',' + producer.lng + '">เปิดใน Google Maps</a>' +
        '</div>' +

        '<div class="card" style="margin-top:14px;">' +
          '<h2 style="margin:0 0 10px; font-size:1.05rem;">ช่องทางติดต่อที่ผู้ผลิตยินยอมเปิดเผย</h2>' +
          '<div class="row-wrap">' +
            (producer.showLine ? '<a class="btn btn-line btn-sm" target="_blank" rel="noopener noreferrer" href="https://line.me/R/ti/p/' + encodeURIComponent(producer.lineId) + '">' + UI.icon('message', 'ui-icon--sm') + ' LINE: ' + UI.escapeHtml(producer.lineId) + '</a>' : '') +
            (producer.showPhone ? '<a class="btn btn-secondary btn-sm" href="tel:' + UI.escapeHtml(producer.phone.replace(/-/g, '')) + '">' + UI.icon('phone', 'ui-icon--sm') + ' โทร: ' + UI.escapeHtml(producer.phone) + '</a>' : '') +
            (!producer.showLine && !producer.showPhone ? '<span class="text-muted text-sm">ผู้ผลิตเลือกปิดการแสดงเบอร์และ LINE กรุณาติดต่อผ่านฟอร์มสอบถามในหน้าสินค้า</span>' : '') +
          '</div>' +
        '</div>' +

        '<div class="section-header">' +
          '<h2 class="section-title">สินค้าทั้งหมด (' + products.length + ')</h2>' +
        '</div>' +
        '<div class="grid-2" id="b09-products">' +
          products.map(function (p) { return UI.renderProductCard(p, { showOriginalPrice: true }); }).join('') +
        '</div>' +
      '</div>';

    document.getElementById('b09-read-more').addEventListener('click', function (e) {
      expandedStory = !expandedStory;
      const full = S.state.lang === 'en' && producer.storyEn ? producer.storyEn : producer.storyTh;
      document.getElementById('b09-story').textContent = expandedStory ? full : full.slice(0, 95) + '...';
      e.target.textContent = expandedStory ? 'ย่อข้อความ' : 'อ่านต่อ';
    });

    UI.bindFavoriteButtons(document.getElementById('b09-products'));
  }

  /* ------------------------------------------------------------------------
     B10: รายการโปรด
     ------------------------------------------------------------------------ */
  function renderB10(root) {
    const favProducts = S.getApprovedProducts().filter(function (p) {
      return S.isFavorite(p.id);
    });

    root.innerHTML =
      '<div class="buyer-shell">' +
        '<h1 class="page-title">รายการโปรดของฉัน (' + favProducts.length + ')</h1>' +
        '<p class="text-sm text-muted">บันทึกไว้บนเบราว์เซอร์เครื่องนี้ชั่วคราวโดยไม่ต้องเข้าสู่ระบบ</p>' +
        (favProducts.length
          ? '<div class="grid-2" id="b10-grid">' + favProducts.map(function (p) { return UI.renderProductCard(p, { showOriginalPrice: true }); }).join('') + '</div>'
          : '<div class="empty-state">' +
              '<div class="empty-state__icon" aria-hidden="true">' + UI.icon('heart', 'ui-icon--lg') + '</div>' +
              '<h2 style="margin:0 0 8px; font-size:1.125rem;">ยังไม่มีสินค้าที่บันทึก</h2>' +
              '<p class="text-muted text-sm">กดปุ่มหัวใจบนการ์ดสินค้าเพื่อเก็บสินค้าที่สนใจไว้ดูภายหลัง</p>' +
              '<a href="#b02" class="btn btn-primary">ไปเลือกชมสินค้า</a>' +
            '</div>') +
      '</div>';

    UI.bindFavoriteButtons(document.getElementById('b10-grid'), function () {
      renderB10(root);
    });
  }

  /* ------------------------------------------------------------------------
     B11: ตั้งค่าภาษา & นโยบาย PDPA
     ------------------------------------------------------------------------ */
  function renderB11(root, onHeaderRefresh) {
    root.innerHTML =
      '<div class="buyer-shell">' +
        '<h1 class="page-title">ตั้งค่าภาษาและนโยบาย PDPA</h1>' +
        '<div class="card stack">' +
          '<div>' +
            '<h2 style="margin:0 0 8px; font-size:1.05rem;">ภาษาที่แสดง</h2>' +
            '<p class="text-sm text-muted" style="margin:0 0 10px;">หากสินค้าใดยังไม่มีชื่อภาษาอังกฤษ ระบบจะแสดงชื่อภาษาไทยแทนโดยอัตโนมัติ</p>' +
            '<div class="row-wrap">' +
              '<button type="button" class="btn ' + (S.state.lang === 'th' ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="b11-th">ภาษาไทย (TH)</button>' +
              '<button type="button" class="btn ' + (S.state.lang === 'en' ? 'btn-primary' : 'btn-secondary') + ' btn-sm" id="b11-en">English (EN)</button>' +
            '</div>' +
          '</div>' +
          '<hr style="border:none; border-top:1px solid var(--color-border); width:100%;">' +
          '<div>' +
            '<h2 style="margin:0 0 8px; font-size:1.05rem;">นโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)</h2>' +
            '<ul class="text-sm" style="padding-left:20px; margin:0; line-height:1.7;">' +
              '<li>ผู้ซื้อสามารถเลือกดูและค้นหาสินค้าได้โดยไม่ต้องสมัครสมาชิก</li>' +
              '<li>ฟอร์มสอบถามสั่งซื้อจะขอความยินยอมก่อนส่งข้อมูลติดต่อให้ผู้ผลิต</li>' +
              '<li>ผู้ผลิตสามารถเลือกเปิด/ปิดการแสดงเบอร์โทรศัพท์ LINE ID และที่อยู่ละเอียดได้ตลอดเวลา</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('b11-th').addEventListener('click', function () {
      S.setLang('th');
      if (onHeaderRefresh) onHeaderRefresh();
      renderB11(root, onHeaderRefresh);
    });
    document.getElementById('b11-en').addEventListener('click', function () {
      S.setLang('en');
      if (onHeaderRefresh) onHeaderRefresh();
      renderB11(root, onHeaderRefresh);
    });
  }

  return {
    renderB01,
    renderB02,
    renderB04,
    renderB05,
    renderB05Success,
    renderShowcase,
    renderB07,
    renderB08,
    renderB09,
    renderB10,
    renderB11
  };
})();
