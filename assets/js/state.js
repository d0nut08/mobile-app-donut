/* ==========================================================================
   Application State, Routing, Search/Filter & i18n Helpers
   ========================================================================== */
window.AppState = (function () {
  const DATA = window.AppData;
  const INITIAL_SOURCE = (window.__DB_CATALOG__ && typeof window.__DB_CATALOG__ === 'object')
    ? window.__DB_CATALOG__
    : DATA;
  const INITIAL_LIVE_DB = Boolean(window.__DB_CONNECTED__ && window.__DB_CATALOG__);

  function cloneOrFallback(source, key) {
    const val = source && source[key] ? source[key] : DATA[key];
    return JSON.parse(JSON.stringify(val));
  }

  function normalizeLookupId(id, prefix) {
    const s = String(id == null ? '' : id).trim();
    if (!s) return '';
    const re = new RegExp('^' + prefix + '(\\d+)$', 'i');
    const m = s.match(re);
    return m ? m[1] : s;
  }

  // โหลดรายการโปรดและภาษาจากเครื่องผู้ใช้ (ตาม Design 1.5 #1 เก็บในเครื่อง ไม่ต้องล็อกอิน)
  function loadLocalArray(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore storage restrictions
    }
  }

  const initialProducers = cloneOrFallback(INITIAL_SOURCE, 'PRODUCERS');
  const initialDistricts = cloneOrFallback(INITIAL_SOURCE, 'DISTRICTS');

  const state = {
    lang: loadLocalArray('cc_lang', 'th'),
    isLiveDb: INITIAL_LIVE_DB,
    role: 'buyer', // 'buyer' | 'producer' | 'admin'
    currentProducerId: (initialProducers[0] && initialProducers[0].id) || 'pr1',
    producerApprovalPreview: 'pending', // สำหรับหน้า P03 ทดสอบ 3 สถานะ
    favorites: loadLocalArray('cc_favorites', ['1', '3']),
    categories: cloneOrFallback(INITIAL_SOURCE, 'CATEGORIES'),
    standards: cloneOrFallback(INITIAL_SOURCE, 'STANDARDS'),
    districts: initialDistricts,
    producers: initialProducers,
    products: cloneOrFallback(INITIAL_SOURCE, 'PRODUCTS'),
    inquiries: cloneOrFallback(INITIAL_SOURCE, 'INQUIRIES'),
    pendingProducers: cloneOrFallback(INITIAL_SOURCE, 'PENDING_PRODUCERS'),
    reports: cloneOrFallback(INITIAL_SOURCE, 'REPORTS'),
    producerStats: cloneOrFallback(INITIAL_SOURCE, 'PRODUCER_STATS'),
    filters: {
      query: '',
      categories: [],
      minPrice: '',
      maxPrice: '',
      district: '',
      standards: [],
      sort: 'newest'
    },
    catalogLimit: 6,
    producerTab: 'all',
    inquiryTab: 'all',
    statsPeriod: 'weekly',
    adminQueueTab: 'producers',
    p01Step: 1,
    p01Draft: {
      groupName: '',
      phone: '',
      email: '',
      password: '',
      docFileName: '',
      docPreviewUrl: '',
      showPhone: true,
      showLine: true,
      showExactAddress: false,
      pdpaAccepted: false
    },
    p06Step: 1,
    p06EditingId: null,
    p06Draft: {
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
    },
    lastInquiry: null,
    lastConfirmed30Days: false
  };

  function t(key, vars) {
    const dict = DATA.I18N[state.lang] || DATA.I18N.th;
    let text = dict[key] || DATA.I18N.th[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace('{' + k + '}', vars[k]);
      });
    }
    return text;
  }

  function setLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'th';
    saveLocal('cc_lang', state.lang);
    document.documentElement.lang = state.lang;
  }

  function toggleFavorite(productId) {
    const key = String(productId);
    const legacyKey = 'p' + key;
    let idx = state.favorites.indexOf(key);
    if (idx < 0 && /^\d+$/.test(key)) {
      idx = state.favorites.indexOf(legacyKey);
    }
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(key);
    }
    saveLocal('cc_favorites', state.favorites);
    return idx < 0;
  }

  function isFavorite(productId) {
    const key = String(productId);
    if (state.favorites.indexOf(key) >= 0) return true;
    const normalized = normalizeLookupId(key, 'p');
    return state.favorites.some(function (fav) {
      return normalizeLookupId(fav, 'p') === normalized;
    });
  }

  // Fuzzy matching เบื้องต้น (FR-01: รองรับการพิมพ์ผิดเล็กน้อย)
  function levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const dp = Array.from({ length: a.length + 1 }, () => []);
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[a.length][b.length];
  }

  function matchesFuzzy(text, query) {
    const cleanQ = (query || '').trim().toLowerCase();
    if (!cleanQ) return true;
    const cleanT = (text || '').toLowerCase();
    if (cleanT.includes(cleanQ)) return true;
    if (cleanQ.length < 3) return false;

    const words = cleanT.split(/[\s,()]+/);
    return words.some(function (word) {
      if (word.length < 3) return false;
      const slice = word.slice(0, Math.min(word.length, cleanQ.length + 1));
      return levenshtein(cleanQ, slice) <= 1 || levenshtein(cleanQ, word) <= 2;
    });
  }

  function getProducerById(id) {
    const raw = String(id == null ? '' : id);
    const norm = normalizeLookupId(raw, 'pr');
    return state.producers.find(function (p) {
      return p.id === raw || p.id === norm;
    });
  }

  function getProductById(id) {
    const raw = String(id == null ? '' : id);
    const norm = normalizeLookupId(raw, 'p');
    return state.products.find(function (p) {
      return p.id === raw || p.id === norm || (p.slug && p.slug === raw);
    });
  }

  function getApprovedProducts() {
    return state.products.filter(function (p) {
      return p.approvalStatus === 'approved' && !p.isHidden;
    });
  }

  function applyCatalogPayload(payload) {
    if (!payload || typeof payload !== 'object') return;
    state.isLiveDb = true;
    state.categories = cloneOrFallback(payload, 'CATEGORIES');
    state.standards = cloneOrFallback(payload, 'STANDARDS');
    state.districts = cloneOrFallback(payload, 'DISTRICTS');
    state.producers = cloneOrFallback(payload, 'PRODUCERS');
    state.products = cloneOrFallback(payload, 'PRODUCTS');
    state.inquiries = cloneOrFallback(payload, 'INQUIRIES');
    state.pendingProducers = cloneOrFallback(payload, 'PENDING_PRODUCERS');
    state.reports = cloneOrFallback(payload, 'REPORTS');
    state.producerStats = cloneOrFallback(payload, 'PRODUCER_STATS');
    if (state.producers[0] && state.producers[0].id) {
      state.currentProducerId = state.producers[0].id;
    }
  }

  function getFilteredProducts(customFilters) {
    const f = customFilters || state.filters;
    let list = getApprovedProducts().filter(function (item) {
      const producer = getProducerById(item.producerId);
      const searchable = [
        item.nameTh,
        item.nameEn,
        item.storyTh,
        producer ? producer.nameTh : '',
        producer ? producer.district : ''
      ].join(' ');

      if (f.query && !matchesFuzzy(searchable, f.query)) return false;
      if (f.categories.length && !f.categories.includes(item.category)) return false;
      if (f.minPrice !== '' && item.price < Number(f.minPrice)) return false;
      if (f.maxPrice !== '' && item.price > Number(f.maxPrice)) return false;
      if (f.district && (!producer || producer.district !== f.district)) return false;
      if (f.standards.length && !f.standards.some(function (s) { return item.standards.includes(s); })) {
        return false;
      }
      return true;
    });

    if (f.sort === 'price_asc') {
      list.sort(function (a, b) { return a.price - b.price; });
    } else if (f.sort === 'price_desc') {
      list.sort(function (a, b) { return b.price - a.price; });
    } else {
      list.sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); });
    }
    return list;
  }

  function parseRoute() {
    const raw = (window.location.hash || '#b01').replace(/^#/, '');
    const parts = raw.split('?');
    const screen = parts[0] || 'b01';
    const params = new URLSearchParams(parts[1] || '');
    return { screen: screen.toLowerCase(), params };
  }

  function navigate(screen, paramsObj) {
    let hash = '#' + screen;
    if (paramsObj) {
      const qs = new URLSearchParams(paramsObj).toString();
      if (qs) hash += '?' + qs;
    }
    if (window.location.hash === hash) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      window.location.hash = hash;
    }
  }

  return {
    state,
    t,
    setLang,
    toggleFavorite,
    isFavorite,
    applyCatalogPayload,
    getProducerById,
    getProductById,
    getApprovedProducts,
    getFilteredProducts,
    parseRoute,
    navigate
  };
})();
