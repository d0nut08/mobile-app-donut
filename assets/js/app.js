/* ==========================================================================
   Main App Controller: Role Switcher, Minimal Line Nav & Hash Router
   ========================================================================== */
(function () {
  const S = window.AppState;
  const UI = window.AppUI;
  const Buyer = window.BuyerViews;
  const Producer = window.ProducerViews;
  const Admin = window.AdminViews;

  const headerContent = document.getElementById('header-content');
  const desktopNavContent = document.getElementById('desktop-nav-content');
  const bottomNav = document.getElementById('bottom-nav');
  const screenRoot = document.getElementById('screen-root');
  const stickyRoot = document.getElementById('sticky-action-root');

  function getNavItemsForRole(role) {
    if (role === 'producer') {
      const unread = S.state.inquiries.filter(function (i) { return i.status === 'unread'; }).length;
      return [
        { screen: 'p04', icon: UI.icon('home'), label: 'หลัก' },
        { screen: 'p05', icon: UI.icon('package'), label: 'สินค้า' },
        { screen: 'p06', icon: UI.icon('plus'), label: 'เพิ่ม', fab: true },
        { screen: 'p07', icon: UI.icon('message'), label: 'ข้อความ', badge: unread },
        { screen: 'p10', icon: UI.icon('settings'), label: 'บัญชี' }
      ];
    }
    if (role === 'admin') {
      const pendingCnt = S.state.pendingProducers.length + S.state.products.filter(function (p) { return p.approvalStatus === 'pending'; }).length;
      return [
        { screen: 'a01', icon: UI.icon('chart'), label: 'ภาพรวม' },
        { screen: 'a02', icon: UI.icon('checkCircle'), label: 'อนุมัติ', badge: pendingCnt },
        { screen: 'a04', icon: UI.icon('flag'), label: 'รายงาน' },
        { screen: 'a06', icon: UI.icon('package'), label: 'ส่งออก' }
      ];
    }
    return [
      { screen: 'b01', icon: UI.icon('home'), label: S.t('navHome') },
      { screen: 'b02', icon: UI.icon('search'), label: S.t('navSearch') },
      { screen: 'b10', icon: UI.icon('heart'), label: S.t('navFav'), badge: S.state.favorites.length },
      { screen: 'b08', icon: UI.icon('users'), label: S.t('navProducers') }
    ];
  }

  function renderHeader() {
    const modeLabelEl = document.getElementById('demo-mode-label');
    if (modeLabelEl) {
      if (S.state.isLiveDb) {
        modeLabelEl.textContent = S.state.lang === 'en'
          ? 'Live Database Connected (MySQL • PDO)'
          : 'เชื่อมต่อฐานข้อมูล MySQL แล้ว (PDO) • ข้อมูลจริง';
      } else {
        modeLabelEl.textContent = S.t('demoBanner');
      }
    }
    headerContent.innerHTML =
      '<a href="#b01" class="brand-logo">' +
        '<span class="brand-logo__mark" aria-hidden="true">' + UI.icon('leaf') + '</span>' +
        '<span class="brand-logo__text">' +
          '<span>' + UI.escapeHtml(S.t('brandName')) + '</span>' +
          '<span class="brand-logo__sub">' + UI.escapeHtml(S.t('brandTagline')) + '</span>' +
        '</span>' +
      '</a>' +
      '<div class="header-actions">' +
        '<div class="lang-toggle" role="group" aria-label="สลับภาษา">' +
          '<button type="button" class="lang-toggle__btn ' + (S.state.lang === 'th' ? 'is-active' : '') + '" id="hdr-lang-th">TH</button>' +
          '<button type="button" class="lang-toggle__btn ' + (S.state.lang === 'en' ? 'is-active' : '') + '" id="hdr-lang-en">EN</button>' +
        '</div>' +
        '<a href="#b10" class="icon-btn header-fav-btn" aria-label="รายการโปรด">' + UI.icon('heart', 'ui-icon--sm') + '</a>' +
        '<a href="#p02" class="btn btn-secondary btn-sm header-login-btn">' +
          UI.icon('user', 'ui-icon--sm') + ' <span>' + (S.state.lang === 'en' ? 'Login' : 'เข้าสู่ระบบ') + '</span>' +
        '</a>' +
      '</div>';

    document.getElementById('hdr-lang-th').addEventListener('click', function () {
      S.setLang('th');
      renderAll();
    });
    document.getElementById('hdr-lang-en').addEventListener('click', function () {
      S.setLang('en');
      renderAll();
    });
  }

  function renderNav(activeScreen) {
    const items = getNavItemsForRole(S.state.role === 'showcase' ? 'buyer' : S.state.role);

    desktopNavContent.innerHTML = items.map(function (it) {
      const isAct = activeScreen === it.screen ? 'is-active' : '';
      return '<a href="#' + it.screen + '" class="desktop-nav__link ' + isAct + '">' +
        '<span aria-hidden="true">' + it.icon + '</span> ' +
        '<span>' + UI.escapeHtml(it.label) + '</span>' +
        (it.badge ? ' <span class="nav-badge" style="position:static;">' + it.badge + '</span>' : '') +
      '</a>';
    }).join('') +
    (S.state.role === 'buyer' || S.state.role === 'showcase'
      ? '<a href="#showcase" class="desktop-nav__link ' + (activeScreen === 'showcase' ? 'is-active' : '') + '">' + UI.icon('leaf', 'ui-icon--sm') + ' ชุด 5 หน้าจอ</a>' +
        '<a href="#b11" class="desktop-nav__link ' + (activeScreen === 'b11' ? 'is-active' : '') + '">' + UI.icon('globe', 'ui-icon--sm') + ' ภาษา/PDPA</a>'
      : '') +
    (S.state.role === 'producer' ? '<a href="#p08" class="desktop-nav__link ' + (activeScreen === 'p08' ? 'is-active' : '') + '">' + UI.icon('chart', 'ui-icon--sm') + ' สถิติ</a>' : '') +
    (S.state.role === 'admin' ? '<a href="#a05" class="desktop-nav__link ' + (activeScreen === 'a05' ? 'is-active' : '') + '">' + UI.icon('settings', 'ui-icon--sm') + ' หมวดหมู่</a>' : '');

    bottomNav.innerHTML = items.map(function (it) {
      const isAct = activeScreen === it.screen ? 'is-active' : '';
      const fabCls = it.fab ? 'bottom-nav__item--fab' : '';
      return '<button type="button" class="bottom-nav__item ' + fabCls + ' ' + isAct + '" data-nav-screen="' + it.screen + '">' +
        '<span aria-hidden="true">' + it.icon + '</span>' +
        '<span>' + UI.escapeHtml(it.label) + '</span>' +
        (it.badge ? '<span class="nav-badge">' + it.badge + '</span>' : '') +
      '</button>';
    }).join('');

    bottomNav.querySelectorAll('[data-nav-screen]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.navigate(btn.getAttribute('data-nav-screen'));
      });
    });
  }

  function syncRoleButtons() {
    document.querySelectorAll('.role-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-role') === S.state.role);
    });
  }

  function inferRoleFromScreen(screen) {
    if (screen === 'showcase') return 'showcase';
    if (screen.startsWith('p')) return 'producer';
    if (screen.startsWith('a')) return 'admin';
    return 'buyer';
  }

  function renderAll() {
    const { screen, params } = S.parseRoute();
    S.state.role = inferRoleFromScreen(screen);
    syncRoleButtons();
    renderHeader();
    renderNav(screen);

    stickyRoot.hidden = true;
    stickyRoot.innerHTML = '';

    const routes = {
      b01: function () { Buyer.renderB01(screenRoot); },
      b02: function () { Buyer.renderB02(screenRoot); },
      b04: function () { Buyer.renderB04(screenRoot, params, stickyRoot); },
      b05: function () { Buyer.renderB05(screenRoot, params); },
      'b05-success': function () { Buyer.renderB05Success(screenRoot, params); },
      showcase: function () { Buyer.renderShowcase(screenRoot); },
      b07: function () { Buyer.renderB07(screenRoot, params); },
      b08: function () { Buyer.renderB08(screenRoot); },
      b09: function () { Buyer.renderB09(screenRoot, params); },
      b10: function () { Buyer.renderB10(screenRoot); },
      b11: function () { Buyer.renderB11(screenRoot, renderAll); },
      p01: function () { Producer.renderP01(screenRoot); },
      p02: function () { Producer.renderP02(screenRoot); },
      p03: function () { Producer.renderP03(screenRoot); },
      p04: function () { Producer.renderP04(screenRoot); },
      p05: function () { Producer.renderP05(screenRoot); },
      p06: function () { Producer.renderP06(screenRoot); },
      p07: function () { Producer.renderP07(screenRoot); },
      p08: function () { Producer.renderP08(screenRoot); },
      p09: function () { Producer.renderP09(screenRoot); },
      p10: function () { Producer.renderP10(screenRoot); },
      a01: function () { Admin.renderA01(screenRoot); },
      a02: function () { Admin.renderA02(screenRoot); },
      a03: function () { Admin.renderA03(screenRoot, params); },
      a04: function () { Admin.renderA04(screenRoot); },
      a05: function () { Admin.renderA05(screenRoot); },
      a06: function () { Admin.renderA06(screenRoot); }
    };

    const handler = routes[screen] || routes.b01;
    handler();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Role Switcher & Showcase Buttons
  document.getElementById('role-btn-buyer').addEventListener('click', function () {
    S.state.role = 'buyer';
    S.navigate('b01');
  });
  document.getElementById('role-btn-showcase').addEventListener('click', function () {
    S.state.role = 'showcase';
    S.navigate('showcase');
  });
  document.getElementById('role-btn-producer').addEventListener('click', function () {
    S.state.role = 'producer';
    S.navigate('p04');
  });
  document.getElementById('role-btn-admin').addEventListener('click', function () {
    S.state.role = 'admin';
    S.navigate('a01');
  });

  window.addEventListener('hashchange', renderAll);
  window.addEventListener('DOMContentLoaded', function () {
    if (!window.__DB_CATALOG__ && window.location.protocol !== 'file:' && typeof fetch === 'function') {
      fetch('api/catalog.php', { headers: { Accept: 'application/json' } })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (json) {
          if (json && json.ok && json.data) {
            S.applyCatalogPayload(json.data);
          }
        })
        .catch(function () { /* fallback to AppData */ })
        .finally(renderAll);
      return;
    }
    renderAll();
  });
})();
