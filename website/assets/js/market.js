/* ============================================================
   青禾集市 · 集市页
   筛选 / 搜索 / 排序 / 分页 / 收藏联动 / 发布闲置
   ============================================================ */
(function (global) {
  'use strict';

  const QH = global.QH;
  if (!QH) return;
  const { $, $$, escapeHTML, icon, money, categoryOf, toast, store, storage } = QH;

  const PAGE_SIZE = 9;
  const state = {
    category: 'all',
    q: '',
    conditions: new Set(),
    price: 'all',
    sort: 'new',
    visible: PAGE_SIZE
  };

  const priceRanges = {
    all: () => true,
    low: (p) => p <= 50,
    mid: (p) => p > 50 && p <= 200,
    high: (p) => p > 200 && p <= 1000,
    top: (p) => p > 1000
  };

  function readQuery() {
    const params = new URLSearchParams(global.location.search);
    const cat = params.get('category');
    if (cat && QH.categories.some((c) => c.id === cat)) state.category = cat;
    const q = params.get('q');
    if (q) state.q = q.trim();
    return params.get('publish') === '1';
  }

  function syncQuery() {
    const params = new URLSearchParams();
    if (state.category !== 'all') params.set('category', state.category);
    if (state.q) params.set('q', state.q);
    const next = params.toString();
    const url = next ? `${global.location.pathname}?${next}` : global.location.pathname;
    global.history.replaceState(null, '', url);
  }

  function buildFilters() {
    const catList = $('#categoryFilters');
    if (catList) {
      const all = QH.getAllItems();
      catList.innerHTML = QH.categories.map((cat) => {
        const count = cat.id === 'all' ? all.length : all.filter((it) => it.category === cat.id).length;
        return `
          <li>
            <button class="filter-item ${state.category === cat.id ? 'is-active' : ''}" type="button" data-category="${cat.id}">
              <span>${escapeHTML(cat.name)}</span>
              <span class="filter-count">${count}</span>
            </button>
          </li>`;
      }).join('');
    }

    const condList = $('#conditionFilters');
    if (condList) {
      const order = ['全新', '几乎全新', '九成新', '八成新', '七成新'];
      const all = QH.getAllItems();
      condList.innerHTML = order.map((cond) => {
        const count = all.filter((it) => it.condition === cond).length;
        return `
          <label class="check-row">
            <input type="checkbox" value="${cond}" data-condition>
            <span>${cond}</span>
            <span class="filter-count" style="margin-left:auto">${count}</span>
          </label>`;
      }).join('');
    }
  }

  function getFiltered() {
    const q = state.q.trim().toLowerCase();
    let list = QH.getAllItems().filter((item) => {
      if (state.category !== 'all' && item.category !== state.category) return false;
      if (state.conditions.size && !state.conditions.has(item.condition)) return false;
      if (!(priceRanges[state.price] || priceRanges.all)(Number(item.price))) return false;
      if (q) {
        const haystack = [item.title, item.desc, item.seller, item.college, ...(item.tags || [])]
          .join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') list = list.slice().sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') list = list.slice().sort((a, b) => b.price - a.price);
    return list;
  }

  function render() {
    const list = getFiltered();
    const grid = $('#marketGrid');
    const empty = $('#emptyState');
    const count = $('#resultCount');
    const total = $('#resultTotal');
    const loadWrap = $('#loadMoreWrap');
    const loadBtn = $('#loadMore');

    if (count) count.innerHTML = `<strong>${list.length}</strong> 件闲置`;
    if (total) total.textContent = String(QH.getAllItems().length);
    const shown = list.slice(0, state.visible);

    if (grid) {
      grid.innerHTML = shown.map(QH.cardHTML).join('');
      grid.style.display = list.length ? '' : 'none';
    }
    if (empty) empty.classList.toggle('is-visible', list.length === 0);
    if (loadWrap) {
      loadWrap.style.display = list.length > state.visible ? '' : 'none';
      if (loadBtn) {
        loadBtn.innerHTML = `加载更多 <span style="color:var(--ink-soft)">（还有 ${Math.max(list.length - state.visible, 0)} 件）</span> ${icon('chevron', 'icon-sm')}`;
      }
    }

    $$('#categoryFilters [data-category]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.category === state.category);
    });
    $$('#priceFilters input').forEach((input) => { input.checked = input.value === state.price; });
    $$('#conditionFilters [data-condition]').forEach((input) => {
      input.checked = state.conditions.has(input.value);
    });
    const search = $('#marketSearch');
    if (search && search.value !== state.q) search.value = state.q;

    syncQuery();
    QH.$$('[data-fav]').forEach((btn) => {
      const active = (QH.store.get(QH.storage.favorites, []) || []).map(String).includes(String(btn.dataset.fav));
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function resetFilters() {
    state.category = 'all';
    state.q = '';
    state.conditions.clear();
    state.price = 'all';
    state.sort = 'new';
    state.visible = PAGE_SIZE;
    const sort = $('#sortSelect');
    if (sort) sort.value = 'new';
    const search = $('#marketSearch');
    if (search) search.value = '';
    render();
  }

  function initFilters() {
    document.addEventListener('click', (e) => {
      const catBtn = e.target.closest('#categoryFilters [data-category]');
      if (catBtn) {
        state.category = catBtn.dataset.category;
        state.visible = PAGE_SIZE;
        render();
      }
    });

    const search = $('#marketSearch');
    if (search) {
      let timer = null;
      search.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.q = search.value.trim();
          state.visible = PAGE_SIZE;
          render();
        }, 220);
      });
    }

    const condWrap = $('#conditionFilters');
    if (condWrap) {
      condWrap.addEventListener('change', (e) => {
        const input = e.target.closest('[data-condition]');
        if (!input) return;
        if (input.checked) state.conditions.add(input.value);
        else state.conditions.delete(input.value);
        state.visible = PAGE_SIZE;
        render();
      });
    }

    $$('#priceFilters input').forEach((input) => {
      input.addEventListener('change', () => {
        state.price = input.value;
        state.visible = PAGE_SIZE;
        render();
      });
    });

    const sort = $('#sortSelect');
    if (sort) {
      sort.addEventListener('change', () => {
        state.sort = sort.value;
        state.visible = PAGE_SIZE;
        render();
      });
    }

    const reset = $('#resetFilters');
    if (reset) reset.addEventListener('click', resetFilters);
    const emptyReset = $('#emptyReset');
    if (emptyReset) emptyReset.addEventListener('click', resetFilters);

    const load = $('#loadMore');
    if (load) {
      load.addEventListener('click', () => {
        state.visible += 6;
        render();
      });
    }
  }

  /* ---------- Publish ---------- */
  const rules = {
    title: (v) => {
      if (!v) return '请填写物品名称';
      if (v.length < 2) return '名称至少 2 个字';
      if (v.length > 40) return '名称不超过 40 个字';
      return '';
    },
    category: (v) => (v ? '' : '请选择分类'),
    price: (v) => {
      if (!v) return '请填写价格';
      const n = Number(v);
      if (Number.isNaN(n) || n <= 0) return '价格需为大于 0 的数字';
      if (n > 99999) return '价格不能超过 99999';
      return '';
    },
    condition: (v) => (v ? '' : '请选择成色'),
    desc: (v) => {
      if (!v) return '请简单描述一下物品';
      if (v.length < 5) return '描述至少 5 个字';
      if (v.length > 200) return '描述不超过 200 个字';
      return '';
    },
    contact: (v) => {
      if (!v) return '请填写联系方式';
      if (v.length < 2) return '联系方式至少 2 个字符';
      return '';
    }
  };

  function setError(field, message) {
    const wrap = field.closest('.field');
    if (!wrap) return;
    wrap.classList.toggle('has-error', Boolean(message));
    const err = wrap.querySelector('.error');
    if (err) err.textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
  }

  function validate(form) {
    let firstInvalid = null;
    Object.keys(rules).forEach((name) => {
      const field = form.elements[name];
      if (!field) return;
      const message = rules[name](String(field.value).trim());
      setError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    const agree = form.elements.agree;
    if (agree && !agree.checked) {
      toast('请先勾选“信息真实有效”');
      if (!firstInvalid) firstInvalid = agree;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function openPublish() {
    const modal = $('#publishModal');
    if (!modal) return;
    QH.openModal(modal);
    const first = $('#pubTitle');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
  }

  function initPublish() {
    const modal = $('#publishModal');
    if (!modal) return;
    $$('[data-open-publish]').forEach((btn) => btn.addEventListener('click', openPublish));

    const catSelect = $('#pubCategory');
    if (catSelect) {
      catSelect.innerHTML = '<option value="">请选择分类</option>' + QH.categories
        .filter((c) => c.id !== 'all')
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join('');
    }

    const condSelect = $('#pubCondition');
    if (condSelect) {
      condSelect.innerHTML = '<option value="">请选择成色</option>' + ['全新', '几乎全新', '九成新', '八成新', '七成新']
        .map((c) => `<option value="${c}">${c}</option>`).join('');
    }

    const desc = $('#pubDesc');
    const count = $('#descCount');
    if (desc && count) {
      desc.addEventListener('input', () => {
        count.textContent = `${desc.value.length} / 200`;
        if (desc.value.length > 200) count.style.color = '#c0472b';
        else count.style.color = '';
      });
    }

    const form = $('#publishForm');
    if (form) {
      form.addEventListener('input', (e) => {
        const field = e.target;
        if (field.name && rules[field.name]) setError(field, '');
      });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validate(form)) return;

        const data = new FormData(form);
        const title = String(data.get('title')).trim();
        const price = Number(data.get('price'));
        const original = Number(data.get('original'));
        const item = {
          id: `u_${Date.now()}`,
          title,
          category: String(data.get('category')),
          price,
          original: original > 0 ? original : null,
          condition: String(data.get('condition')),
          seller: '我',
          college: '软件工程',
          time: '刚刚',
          featured: false,
          mine: true,
          tags: ['我发布的', String(data.get('condition'))],
          contact: String(data.get('contact')).trim(),
          desc: String(data.get('desc')).trim()
        };

        const custom = store.get(storage.customItems, []);
        custom.unshift(item);
        store.set(storage.customItems, custom);

        form.reset();
        if (count) count.textContent = '0 / 200';
        $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
        QH.closeModal(modal);
        toast('发布成功，已出现在集市首页');

        state.category = 'all';
        state.q = '';
        state.conditions.clear();
        state.price = 'all';
        state.sort = 'new';
        state.visible = PAGE_SIZE;
        const search = $('#marketSearch');
        if (search) search.value = '';
        const sort = $('#sortSelect');
        if (sort) sort.value = 'new';
        render();
        const grid = $('#marketGrid');
        if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  /* ---------- Init ---------- */
  function init() {
    const autoPublish = readQuery();
    buildFilters();
    initFilters();
    initPublish();
    render();
    QH.refreshMarket = render;
    if (autoPublish) setTimeout(openPublish, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
