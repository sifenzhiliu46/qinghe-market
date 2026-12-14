/* ============================================================
   青禾集市 · 公共交互层
   主题 / 导航 / 商品渲染 / 收藏 / 详情弹窗 / 提示
   ============================================================ */
(function (global) {
  'use strict';

  const QH = (global.QH = global.QH || {});
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const STORAGE = {
    theme: 'qh_theme',
    favorites: 'qh_favorites',
    customItems: 'qh_custom_items',
    messages: 'qh_messages'
  };

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        /* 隐私模式下静默降级 */
      }
    }
  };

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const icon = (name, cls) =>
    `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${QH.icons[name] || QH.icons.box}</svg>`;

  const categoryOf = (id) => QH.categories.find((c) => c.id === id) || QH.categories[QH.categories.length - 1];
  const money = (n) => Number(n).toLocaleString('zh-CN');

  const getCustomItems = () => store.get(STORAGE.customItems, []);
  const getAllItems = () => getCustomItems().concat(QH.items);
  const findItem = (id) => getAllItems().find((it) => String(it.id) === String(id));

  QH.store = store;
  QH.storage = STORAGE;
  QH.getAllItems = getAllItems;
  QH.findItem = findItem;
  QH.categoryOf = categoryOf;
  QH.escapeHTML = escapeHTML;
  QH.icon = icon;
  QH.money = money;
  QH.$ = $;
  QH.$$ = $$;

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(message) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = `${icon('check', 'icon-sm')}<span>${escapeHTML(message)}</span>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  QH.toast = toast;

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    store.set(STORAGE.theme, theme);
    const btn = $('#themeToggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? icon('sun') : icon('moon');
      btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
      btn.setAttribute('title', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1410' : '#f7f4ec');
  }

  function initTheme() {
    const saved = store.get(STORAGE.theme, null);
    applyTheme(saved || 'light');
    const btn = $('#themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      });
    }
  }

  /* ---------- Scroll lock / modal helpers ---------- */
  const syncScrollLock = () => {
    const locked = $$('.modal.is-open').length > 0 || $('.drawer.is-open');
    document.body.classList.toggle('no-scroll', !!locked);
  };

  let lastFocus = null;
  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncScrollLock();
    const focusable = modal.querySelector('[data-autofocus], .modal-close, input, button, a');
    setTimeout(() => focusable && focusable.focus({ preventScroll: true }), 40);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    syncScrollLock();
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  QH.openModal = openModal;
  QH.closeModal = closeModal;

  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    const modal = $('.modal.is-open');
    if (!modal) return;
    const items = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', modal)
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = $('.modal.is-open');
      if (modal) closeModal(modal);
      closeDrawer();
      closeNav();
    }
    trapFocus(e);
  });

  /* ---------- Header / navigation ---------- */
  function closeNav() {
    const header = $('.site-header');
    if (header) header.classList.remove('nav-open');
    const btn = $('#menuToggle');
    if (btn) {
      btn.innerHTML = icon('menu');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function initHeader() {
    const header = $('.site-header');
    const menu = $('#menuToggle');
    if (menu) {
      menu.innerHTML = icon('menu');
      menu.addEventListener('click', () => {
        const open = header.classList.toggle('nav-open');
        menu.innerHTML = open ? icon('close') : icon('menu');
        menu.setAttribute('aria-expanded', String(open));
      });
    }
    $$('.main-nav a').forEach((a) => a.addEventListener('click', closeNav));

    const toTop = $('#toTop');
    const onScroll = () => {
      const y = global.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (toTop) toTop.classList.toggle('is-visible', y > 520);
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', () => global.scrollTo({ top: 0, behavior: 'smooth' }));
    }
    global.addEventListener('resize', () => {
      if (global.innerWidth > 900) closeNav();
    });
  }

  /* ---------- Scroll reveal & counters ---------- */
  function initReveal() {
    const nodes = $$('[data-reveal]');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in global)) {
      nodes.forEach((n) => n.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    nodes.forEach((n) => io.observe(n));
  }

  function initCounters() {
    const nums = $$('[data-count]');
    if (!nums.length) return;
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1300;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals) + suffix;
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in global)) {
      nums.forEach(run);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    nums.forEach((n) => io.observe(n));
  }

  /* ---------- Favorites ---------- */
  const getFavorites = () => {
    const list = store.get(STORAGE.favorites, []);
    return Array.isArray(list) ? list.map(String) : [];
  };
  const isFavorite = (id) => getFavorites().includes(String(id));

  function updateFavoriteUI() {
    const favs = getFavorites();
    $$('[data-fav]').forEach((btn) => {
      const active = favs.includes(String(btn.dataset.fav));
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('aria-label', active ? '取消收藏' : '收藏这件闲置');
    });
    $$('[data-fav-count]').forEach((el) => {
      el.textContent = String(favs.length);
      el.style.display = favs.length ? '' : 'none';
    });
    renderFavoriteList();
  }

  function toggleFavorite(id) {
    const stringId = String(id);
    const favs = getFavorites();
    const idx = favs.indexOf(stringId);
    if (idx >= 0) {
      favs.splice(idx, 1);
      toast('已取消收藏');
    } else {
      favs.unshift(stringId);
      toast('已加入收藏，稍后再看');
    }
    store.set(STORAGE.favorites, favs);
    updateFavoriteUI();
  }

  function renderFavoriteList() {
    const list = $('#favList');
    const empty = $('#favEmpty');
    if (!list) return;
    const favs = getFavorites();
    const items = favs.map(findItem).filter(Boolean);
    if (!items.length) {
      list.innerHTML = '';
      if (empty) empty.style.display = '';
      return;
    }
    if (empty) empty.style.display = 'none';
    list.innerHTML = items.map((item) => {
      const cat = categoryOf(item.category);
      return `
        <div class="fav-item" data-open-item="${escapeHTML(item.id)}" role="button" tabindex="0">
          <div class="fav-thumb tint-${cat.tint}">${icon(cat.icon)}</div>
          <div class="fav-info">
            <strong>${escapeHTML(item.title)}</strong>
            <span>¥${money(item.price)}</span>
          </div>
          <button class="fav-remove" type="button" data-fav-remove="${escapeHTML(item.id)}" aria-label="移除收藏">
            ${icon('close', 'icon-sm')}
          </button>
        </div>`;
    }).join('');
  }

  function openDrawer() {
    const drawer = $('#favDrawer');
    const overlay = $('#favOverlay');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.removeAttribute('inert');
    drawer.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.classList.add('is-open');
    syncScrollLock();
    setTimeout(() => {
      const close = $('#favClose');
      if (close) close.focus({ preventScroll: true });
    }, 40);
  }

  function closeDrawer() {
    const drawer = $('#favDrawer');
    const overlay = $('#favOverlay');
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('inert', '');
    drawer.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.classList.remove('is-open');
    syncScrollLock();
    const btn = $('#favBtn');
    if (btn) btn.focus({ preventScroll: true });
  }
  QH.closeDrawer = closeDrawer;

  /* ---------- Chrome (modal / drawer / toast / back-to-top) ---------- */
  function ensureChrome() {
    if (!$('#detailModal')) {
      document.body.insertAdjacentHTML('beforeend', `
        <div class="modal" id="detailModal" aria-hidden="true">
          <div class="modal-overlay" data-close-modal></div>
          <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="detailTitle">
            <button class="modal-close" type="button" data-close-modal aria-label="关闭详情">${icon('close')}</button>
            <div id="detailContent"></div>
          </div>
        </div>

        <div class="drawer-overlay" id="favOverlay" data-close-drawer></div>
        <aside class="drawer" id="favDrawer" aria-hidden="true" aria-label="我的收藏" inert>
          <div class="drawer-head">
            <h2>我的收藏 <span class="pill" data-fav-count>0</span></h2>
            <button class="icon-btn" id="favClose" type="button" data-close-drawer aria-label="关闭收藏">${icon('close')}</button>
          </div>
          <div class="drawer-body">
            <div id="favList"></div>
            <div class="fav-empty" id="favEmpty">
              ${icon('heart', 'icon-lg')}
              <p>还没有收藏任何闲置<br>逛逛集市，把心动的好物存起来</p>
            </div>
          </div>
          <div class="drawer-foot">
            <a class="btn btn-primary btn-block" href="market.html">去逛集市 ${icon('arrowRight', 'icon-sm')}</a>
          </div>
        </aside>

        <div class="toast" id="toast" role="status" aria-live="polite"></div>
        <button class="to-top" id="toTop" type="button" aria-label="回到顶部">${icon('arrowRight')}</button>
      `);
    }

    document.addEventListener('click', (e) => {
      const closer = e.target.closest('[data-close-modal]');
      if (closer) closeModal(closer.closest('.modal'));
      if (e.target.closest('[data-close-drawer]')) closeDrawer();
    });

    const favBtn = $('#favBtn');
    if (favBtn) favBtn.addEventListener('click', openDrawer);

    document.addEventListener('click', (e) => {
      const remove = e.target.closest('[data-fav-remove]');
      if (remove) {
        e.stopPropagation();
        toggleFavorite(remove.dataset.favRemove);
        return;
      }
      const fav = e.target.closest('[data-fav]');
      if (fav) {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(fav.dataset.fav);
        return;
      }
      const opener = e.target.closest('[data-open-item]');
      if (opener) {
        openDetail(opener.dataset.openItem);
        if (opener.closest('.drawer')) closeDrawer();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const opener = e.target.closest('[data-open-item], .item-card');
      if (opener && !e.target.closest('button')) {
        e.preventDefault();
        openDetail(opener.dataset.openItem || opener.dataset.id);
      }
    });
  }

  /* ---------- Rendering ---------- */
  function cardHTML(item, index) {
    const cat = categoryOf(item.category);
    const fav = isFavorite(item.id);
    return `
      <article class="item-card" data-id="${escapeHTML(item.id)}" data-open-item="${escapeHTML(item.id)}"
        tabindex="0" role="button" style="animation-delay:${Math.min(index || 0, 8) * 45}ms">
        <div class="item-media tint-${cat.tint}">
          ${icon(cat.icon)}
          <span class="condition-badge">${escapeHTML(item.condition)}</span>
          ${item.mine ? '<span class="mine-badge">我发布的</span>' : ''}
          <button class="fav-btn ${fav ? 'is-active' : ''}" type="button" data-fav="${escapeHTML(item.id)}"
            aria-pressed="${fav}" aria-label="${fav ? '取消收藏' : '收藏这件闲置'}">${icon('heart')}</button>
        </div>
        <div class="item-body">
          <span class="item-cat">${escapeHTML(cat.name)}</span>
          <h3 class="item-title">${escapeHTML(item.title)}</h3>
          <div class="item-tags">${(item.tags || []).slice(0, 2).map((t) => `<span>${escapeHTML(t)}</span>`).join('')}</div>
          <div class="item-price-row">
            <span class="item-price"><small>¥</small>${money(item.price)}</span>
            ${item.original ? `<span class="item-original">¥${money(item.original)}</span>` : ''}
          </div>
          <div class="item-meta">
            <span class="avatar">${escapeHTML(String(item.seller || '同').slice(0, 1))}</span>
            <span>${escapeHTML(item.seller)}</span>
            <span class="dot"></span>
            <span>${escapeHTML(item.time)}</span>
          </div>
        </div>
      </article>`;
  }
  QH.cardHTML = cardHTML;

  function renderHome() {
    const featured = $('#featuredGrid');
    if (featured) {
      const list = getAllItems().filter((it) => it.featured).slice(0, 6);
      featured.innerHTML = list.map(cardHTML).join('');
    }

    const cats = $('#categoryGrid');
    if (cats) {
      const all = getAllItems();
      cats.innerHTML = QH.categories.filter((c) => c.id !== 'all').map((c) => {
        const count = all.filter((it) => it.category === c.id).length;
        return `
          <a class="cat-card" href="market.html?category=${c.id}" data-tint="${c.tint}" data-reveal style="--delay:${count * 18}ms">
            <span class="cat-icon">${icon(c.icon)}</span>
            <span class="cat-name">${escapeHTML(c.name)}</span>
            <span class="cat-count">${count} 件在售</span>
            <span class="cat-arrow">${icon('arrowUpRight', 'icon-sm')}</span>
          </a>`;
      }).join('');
    }

    const collage = $('#heroCollage');
    if (collage) {
      const [a, b, c] = getAllItems().filter((it) => it.featured).slice(0, 3);
      const mini = (item, extra) => {
        if (!item) return '';
        const cat = categoryOf(item.category);
        return `
          <div class="float-card" ${extra || ''}>
            <div class="item-media tint-${cat.tint}">${icon(cat.icon)}</div>
            <div class="float-body">
              <span class="float-cat">${escapeHTML(cat.short)}</span>
              <h3>${escapeHTML(item.title)}</h3>
              <span class="float-price">¥${money(item.price)} <small>· ${escapeHTML(item.condition)}</small></span>
            </div>
          </div>`;
      };
      collage.insertAdjacentHTML('afterbegin', mini(a) + mini(b) + mini(c));
    }
  }

  /* ---------- Detail modal ---------- */
  function openDetail(id) {
    const item = findItem(id);
    if (!item) {
      toast('这件闲置已经下架了');
      return;
    }
    const cat = categoryOf(item.category);
    const fav = isFavorite(item.id);
    const content = $('#detailContent');
    if (!content) return;
    content.innerHTML = `
      <div class="detail-grid">
        <div class="detail-media tint-${cat.tint}">
          ${icon(cat.icon)}
          <span class="condition-badge">${escapeHTML(item.condition)}</span>
          ${item.mine ? '<span class="mine-badge">我发布的</span>' : ''}
        </div>
        <div class="detail-body">
          <span class="detail-cat">${escapeHTML(cat.name)} · ${escapeHTML(item.college)}</span>
          <h2 class="detail-title" id="detailTitle">${escapeHTML(item.title)}</h2>
          <div class="detail-price">
            <strong><small>¥</small>${money(item.price)}</strong>
            ${item.original ? `<del>原价 ¥${money(item.original)}</del>` : ''}
          </div>
          <div class="detail-tags">${(item.tags || []).map((t) => `<span>${escapeHTML(t)}</span>`).join('')}</div>
          <p class="detail-desc">${escapeHTML(item.desc)}</p>
          <div class="seller-box">
            <span class="avatar">${escapeHTML(String(item.seller).slice(0, 1))}</span>
            <div>
              <strong>${escapeHTML(item.seller)}</strong>
              <span>${escapeHTML(item.college)} · ${escapeHTML(item.time)}发布</span>
            </div>
            <span class="pill">${item.mine ? '我发布的' : '校内认证'}</span>
          </div>
          <div class="detail-actions">
            <button class="btn btn-primary" type="button" id="contactSeller" data-contact="${escapeHTML(item.contact || '')}">
              ${icon('chat', 'icon-sm')} 联系卖家
            </button>
            <button class="btn btn-ghost ${fav ? 'is-active' : ''}" type="button" id="detailFav">
              ${icon('heart', 'icon-sm')} ${fav ? '已收藏' : '收藏'}
            </button>
            ${item.mine ? `<button class="btn btn-ghost" type="button" id="removeMine">${icon('trash', 'icon-sm')} 下架</button>` : ''}
          </div>
          <div class="detail-safety">
            ${icon('shield', 'icon-sm')}
            <span>建议在校内公共区域面交，先验货再付款；本站为课程演示项目，请勿进行真实交易。</span>
          </div>
        </div>
      </div>`;
    openModal($('#detailModal'));
    updateFavoriteUI();

    const contactBtn = $('#contactSeller');
    if (contactBtn) {
      contactBtn.addEventListener('click', async () => {
        const contact = contactBtn.dataset.contact || 'qinghe_demo';
        try {
          await navigator.clipboard.writeText(contact);
          toast(`微信号已复制：${contact}`);
        } catch (err) {
          toast(`卖家微信：${contact}`);
        }
        contactBtn.innerHTML = `${icon('check', 'icon-sm')} 微信：${escapeHTML(contact)}`;
      });
    }

    const detailFav = $('#detailFav');
    if (detailFav) {
      detailFav.addEventListener('click', () => {
        toggleFavorite(item.id);
        const active = isFavorite(item.id);
        detailFav.innerHTML = `${icon('heart', 'icon-sm')} ${active ? '已收藏' : '收藏'}`;
        detailFav.classList.toggle('is-active', active);
      });
    }

    const removeMine = $('#removeMine');
    if (removeMine) {
      removeMine.addEventListener('click', () => {
        const remain = getCustomItems().filter((it) => String(it.id) !== String(item.id));
        store.set(STORAGE.customItems, remain);
        const favs = getFavorites().filter((f) => f !== String(item.id));
        store.set(STORAGE.favorites, favs);
        closeModal($('#detailModal'));
        updateFavoriteUI();
        if (typeof QH.refreshMarket === 'function') QH.refreshMarket();
        if (typeof QH.refreshHome === 'function') QH.refreshHome();
        toast('已下架这件闲置');
      });
    }
  }
  QH.openDetail = openDetail;

  /* ---------- Init ---------- */
  function initCommon() {
    initTheme();
    ensureChrome();
    initHeader();
    updateFavoriteUI();
    renderHome();
    initReveal();
    initCounters();
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCommon);
  } else {
    initCommon();
  }
})(window);
