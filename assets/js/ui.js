/* ==========================================================================
   Shared UI Components, Minimal Line Icons, Escaping (XSS-safe) & Modals
   ========================================================================== */
window.AppUI = (function () {
  const { state, t, isFavorite, toggleFavorite, getProducerById } = window.AppState;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Minimal Line SVG Icons (Consistent stroke-width: 1.8)
  function icon(name, extraClass) {
    const cls = 'ui-icon' + (extraClass ? ' ' + extraClass : '');
    const wrap = function (body, extraAttrs) {
      return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extraAttrs || '') + '>' + body + '</svg>';
    };

    const icons = {
      leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
      home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      heartFilled: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="currentColor"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
      user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      filter: '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
      chevronLeft: '<path d="m15 18-6-6 6-6"/>',
      chevronRight: '<path d="m9 18 6-6-6-6"/>',
      chevronDown: '<path d="m6 9 6 6 6-6"/>',
      arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
      arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
      phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>',
      message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
      checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
      calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/>',
      package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
      plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
      award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
      catFood: '<path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M8 20h8"/><path d="M9 5c0 1.5 1 2 1 3"/><path d="M15 5c0 1.5 1 2 1 3"/>',
      catAgri: '<path d="M7 20h10"/><path d="M12 20V9"/><path d="M12 14c-3.5 0-5.5-2.5-5.5-5.5 3.5 0 5.5 2.5 5.5 5.5Z"/><path d="M12 11c3.5 0 5.5-2.5 5.5-5.5-3.5 0-5.5 2.5-5.5 5.5Z"/>',
      catCraft: '<path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7L5 10Z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M9 14.5h6"/>',
      catFabric: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16"/><path d="M4 15h16"/><path d="M9 5v14"/><path d="M15 5v14"/>'
    };

    return wrap(icons[name] || icons.leaf);
  }

  function categoryIcon(cat) {
    const key = typeof cat === 'string' ? cat : (cat && (cat.icon || cat.id));
    const map = {
      food: 'catFood',
      agri: 'catAgri',
      craft: 'catCraft',
      fabric: 'catFabric'
    };
    if (map[key]) return icon(map[key]);
    if (cat && cat.icon && !map[cat.icon]) return '<span>' + escapeHtml(cat.icon) + '</span>';
    return icon('leaf');
  }

  function productName(product) {
    if (state.lang === 'en' && product.nameEn && product.nameEn.trim()) {
      return product.nameEn;
    }
    return product.nameTh;
  }

  function producerName(producer) {
    if (!producer) return '';
    if (state.lang === 'en' && producer.nameEn && producer.nameEn.trim()) {
      return producer.nameEn;
    }
    return producer.nameTh;
  }

  function categoryName(catId) {
    const found = state.categories.find(function (c) { return c.id === catId; });
    if (!found) return catId;
    return state.lang === 'en' ? found.nameEn : found.nameTh;
  }

  function renderStatusBadge(status) {
    const map = {
      in_stock: { label: t('inStock') },
      preorder: { label: t('preorder') },
      out_of_stock: { label: t('outOfStock') },
      approved: { label: 'เผยแพร่' },
      pending: { label: t('pending') },
      rejected: { label: t('rejected') },
      hidden: { label: t('hidden') },
      draft: { label: t('draft') }
    };
    const info = map[status] || { label: status };
    return '<span class="status-badge status-badge--' + escapeHtml(status) + '">' +
      '<span class="status-badge__dot" aria-hidden="true"></span> ' + escapeHtml(info.label) +
      '</span>';
  }

  function renderProductCard(product, options) {
    const opts = options || {};
    const producer = getProducerById(product.producerId);
    const fav = isFavorite(product.id);
    const cover = (product.images && product.images[0]) ? product.images[0] : {
      src: 'assets/images/prod-fabric.jpg',
      alt: product.nameTh
    };
    const showOrig = opts.showOriginalPrice && product.originalPrice && product.originalPrice > product.price;
    const showBest = opts.showBestSellerBadge && product.isBestSeller;

    return (
      '<article class="product-card">' +
        '<div class="product-card__media">' +
          '<img class="product-card__img" loading="lazy" src="' + escapeHtml(cover.src) + '" alt="' + escapeHtml(cover.alt || product.nameTh) + '">' +
          (showBest ? '<span class="product-card__badge-top">ขายดี</span>' : '') +
          '<button type="button" class="icon-btn product-card__fav ' + (fav ? 'is-favorited' : '') + '" ' +
            'data-fav-id="' + escapeHtml(product.id) + '" ' +
            'aria-pressed="' + (fav ? 'true' : 'false') + '" ' +
            'aria-label="' + (fav ? 'นำออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด') + '">' +
            icon(fav ? 'heartFilled' : 'heart', 'ui-icon--sm') +
          '</button>' +
        '</div>' +
        '<div class="product-card__body">' +
          '<h3 class="product-card__title">' +
            '<a href="#b04?id=' + encodeURIComponent(product.id) + '">' + escapeHtml(productName(product)) + '</a>' +
          '</h3>' +
          '<div class="product-card__producer">' + escapeHtml(producerName(producer)) + '</div>' +
          '<div class="product-card__price-row">' +
            '<span class="product-card__price">฿' + Number(product.price).toLocaleString('th-TH') + '</span>' +
            (showOrig ? '<span class="product-card__original-price">฿' + Number(product.originalPrice).toLocaleString('th-TH') + '</span>' : '') +
          '</div>' +
          renderStatusBadge(product.status) +
        '</div>' +
      '</article>'
    );
  }

  function renderDemoAlert(title, detailText) {
    return (
      '<div class="demo-notice" role="status">' +
        '<span aria-hidden="true" style="color:var(--color-primary-text);">' + icon('info', 'ui-icon--lg') + '</span>' +
        '<div>' +
          '<strong>' + escapeHtml(title) + '</strong>' +
          '<p class="text-sm" style="margin:4px 0 0;">' + escapeHtml(detailText || t('demoNoDbNotice')) + '</p>' +
        '</div>' +
      '</div>'
    );
  }

  // Modal / Bottom Sheet Controller
  const backdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalFooter = document.getElementById('modal-footer');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  let lastFocused = null;

  function openModal(options) {
    lastFocused = document.activeElement;
    modalTitle.textContent = options.title || '';
    modalBody.innerHTML = options.bodyHtml || '';
    if (options.footerHtml) {
      modalFooter.innerHTML = options.footerHtml;
      modalFooter.hidden = false;
    } else {
      modalFooter.innerHTML = '';
      modalFooter.hidden = true;
    }
    backdrop.hidden = false;
    modalCloseBtn.focus();
  }

  function closeModal() {
    backdrop.hidden = true;
    modalBody.innerHTML = '';
    modalFooter.innerHTML = '';
    modalFooter.hidden = true;
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }
  if (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && backdrop && !backdrop.hidden) {
      closeModal();
    }
  });

  // Toast Notification with optional Undo
  let toastTimer = null;
  function showToast(message, undoCallback) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    if (toastTimer) clearTimeout(toastTimer);
    region.innerHTML = '';

    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<span>' + escapeHtml(message) + '</span>';

    if (typeof undoCallback === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast__undo';
      btn.textContent = 'ยกเลิก';
      btn.addEventListener('click', function () {
        undoCallback();
        region.innerHTML = '';
      });
      el.appendChild(btn);
    }

    region.appendChild(el);
    toastTimer = setTimeout(function () {
      region.innerHTML = '';
    }, 4500);
  }

  function bindFavoriteButtons(container, onToggle) {
    if (!container) return;
    container.querySelectorAll('[data-fav-id]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.getAttribute('data-fav-id');
        const added = toggleFavorite(id);
        btn.classList.toggle('is-favorited', added);
        btn.setAttribute('aria-pressed', added ? 'true' : 'false');
        btn.innerHTML = icon(added ? 'heartFilled' : 'heart', 'ui-icon--sm');
        showToast(added ? 'บันทึกในรายการโปรดแล้ว' : 'นำออกจากรายการโปรดแล้ว');
        if (typeof onToggle === 'function') onToggle(id, added);
      });
    });
  }

  return {
    escapeHtml,
    icon,
    categoryIcon,
    productName,
    producerName,
    categoryName,
    renderStatusBadge,
    renderProductCard,
    renderDemoAlert,
    openModal,
    closeModal,
    showToast,
    bindFavoriteButtons
  };
})();
