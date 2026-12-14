/* ============================================================
   青禾集市 · 关于页
   FAQ 手风琴 / 留言表单
   ============================================================ */
(function (global) {
  'use strict';

  const QH = global.QH;
  if (!QH) return;
  const { $, $$, escapeHTML, toast, store } = QH;

  function initFaq() {
    $$('.faq-item').forEach((item) => {
      const btn = item.querySelector('.faq-q');
      const panel = item.querySelector('.faq-a');
      if (!btn || !panel) return;
      btn.addEventListener('click', () => {
        const open = item.classList.contains('is-open');
        $$('.faq-item.is-open').forEach((other) => {
          other.classList.remove('is-open');
          const p = other.querySelector('.faq-a');
          if (p) p.style.maxHeight = '0px';
          const q = other.querySelector('.faq-q');
          if (q) q.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          panel.style.maxHeight = `${panel.scrollHeight}px`;
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  function initContact() {
    const form = $('#contactForm');
    if (!form) return;
    const name = $('#contactName');
    const contact = $('#contactWay');
    const message = $('#contactMessage');
    const count = $('#messageCount');

    if (message && count) {
      message.addEventListener('input', () => {
        count.textContent = `${message.value.length} / 160`;
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      [name, contact, message].forEach((field) => {
        if (!field) return;
        const wrap = field.closest('.field');
        const value = field.value.trim();
        let error = '';
        if (!value) error = '这一项还没有填写';
        else if (field === message && value.length < 6) error = '至少写 6 个字，让我们更了解你的想法';
        else if (field === message && value.length > 160) error = '留言不超过 160 个字';
        if (wrap) {
          wrap.classList.toggle('has-error', Boolean(error));
          const err = wrap.querySelector('.error');
          if (err) err.textContent = error;
        }
        if (error && ok) {
          ok = false;
          field.focus();
        }
      });
      if (!ok) return;

      const list = store.get(QH.storage.messages, []);
      list.unshift({
        name: name.value.trim(),
        contact: contact.value.trim(),
        message: message.value.trim(),
        at: new Date().toISOString()
      });
      store.set(QH.storage.messages, list.slice(0, 20));
      toast('留言已保存，谢谢你的建议');
      form.reset();
      if (count) count.textContent = '0 / 160';
      $$('.field.has-error', form).forEach((f) => f.classList.remove('has-error'));
    });

    form.addEventListener('input', (e) => {
      const wrap = e.target.closest('.field');
      if (wrap) wrap.classList.remove('has-error');
    });
  }

  function init() {
    initFaq();
    initContact();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
