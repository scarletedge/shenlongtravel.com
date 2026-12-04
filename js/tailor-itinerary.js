/* 私人定制行程：靈感卡 + 四步點選。
   點一張靈感卡會套用選項，並捲到完成的摘要，可以直接傳 WhatsApp。
   手機底部的 WhatsApp 列跟摘要按鈕共用同一則預填訊息；什麼都沒選時改送較短的既有詢問句。
   兩顆 WhatsApp 都走 saveLead，同一則內容不會連寫兩筆。
   不送出舊的五段表單。點 WhatsApp 或電郵時，順手把同一則需求寫進
   itineraryRequests（與舊表單同一集合），寫入失敗也不擋聯絡。
   WhatsApp：https://wa.me/85268746147
   電郵：vietnam@shenlongtravel.com
   文案放在頁面 data 屬性，繁體／簡體各寫各的。 */
(function () {
  var root = document.getElementById('tailor');
  if (!root) return;

  var state = { daysTouched: false, exactPax: null, lastSaved: '' };

  function attr(name) {
    return root.getAttribute(name) || '';
  }

  function clean(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? clean(el.value) : '';
  }

  function buttons(group, pressedOnly) {
    var sel = '[data-group="' + group + '"] button' + (pressedOnly ? '[aria-pressed="true"]' : '');
    return Array.prototype.slice.call(root.querySelectorAll(sel));
  }

  function labels(group) {
    return buttons(group, true).map(function (btn) { return clean(btn.textContent); });
  }

  function serviceLabels() {
    return buttons('services', true).map(function (btn) {
      return clean(btn.getAttribute('data-short') || btn.textContent);
    });
  }

  function servicesLine() {
    var names = serviceLabels();
    if (!names.length) return '';
    return attr('data-services-label') + names.join('、');
  }

  function setGroup(group, values) {
    var allow = {};
    (values || []).forEach(function (item) { if (item) allow[item] = true; });
    buttons(group, false).forEach(function (btn) {
      btn.setAttribute('aria-pressed', allow[btn.getAttribute('data-value')] ? 'true' : 'false');
    });
  }

  function activeCard() {
    return root.querySelector('.tailor-card[aria-pressed="true"]');
  }

  function daysLabel() {
    var card = activeCard();
    var pill = buttons('days', true)[0];
    var pillText = pill ? clean(pill.textContent) : '';
    if (card && !state.daysTouched) return card.getAttribute('data-days-label') || pillText;
    return pillText;
  }

  function paxLabel() {
    var from = attr('data-pax-from') || '人';
    var to = attr('data-person') || '位';
    if (state.exactPax != null) return state.exactPax + ' ' + to;
    var pill = labels('pax')[0] || '';
    return pill ? pill.split(from).join(to) : '';
  }

  function summaryLine() {
    var parts = [];
    var dest = labels('dest');
    var days = daysLabel();
    var pax = paxLabel();
    var vibe = labels('vibe');
    if (dest.length) parts.push(dest.join('、'));
    if (days) parts.push(days);
    if (pax) parts.push(pax);
    if (vibe.length) parts.push(vibe.join('、'));
    var services = servicesLine();
    if (services) parts.push(services);
    return parts.join(' · ');
  }

  function extraLines() {
    var arrive = [val('tailor-arrive-date'), val('tailor-arrive-time'), val('tailor-arrive-airport')].filter(Boolean).join(' ');
    var depart = [val('tailor-depart-date'), val('tailor-depart-time'), val('tailor-depart-airport')].filter(Boolean).join(' ');
    var note = val('tailor-note');
    var lines = [];
    if (arrive) lines.push(attr('data-arrive-label') + arrive);
    if (depart) lines.push(attr('data-depart-label') + depart);
    if (note) lines.push(attr('data-note-label') + note);
    return lines;
  }

  function buildMessage() {
    var blocks = [attr('data-hello')];
    var picks = [];
    var card = activeCard();
    var days = daysLabel();
    var pax = paxLabel();
    var dest = labels('dest');
    var vibe = labels('vibe');
    if (card) picks.push(attr('data-inspo-label') + (card.getAttribute('data-title') || ''));
    if (dest.length) picks.push(attr('data-dest-label') + dest.join('、'));
    if (days) picks.push(attr('data-days-label') + days);
    if (pax) picks.push(attr('data-pax-label') + pax);
    if (vibe.length) picks.push(attr('data-vibe-label') + vibe.join('、'));
    var services = servicesLine();
    if (services) picks.push(services);
    blocks.push(picks.length ? picks.join('\n') : attr('data-bare'));
    var extra = extraLines();
    if (extra.length) blocks.push(attr('data-extra-label') + '\n' + extra.join('\n'));
    blocks.push(attr('data-close'));
    return blocks.filter(Boolean).join('\n\n');
  }

  function hasPick() {
    if (activeCard()) return true;
    if (state.exactPax != null) return true;
    if (labels('dest').length || labels('days').length || labels('pax').length || labels('vibe').length || serviceLabels().length) return true;
    return extraLines().length > 0;
  }

  function genericInquiry() {
    return [attr('data-hello'), attr('data-bare')].filter(Boolean).join('\n\n');
  }

  function waUrl(el, text) {
    var base = (el && el.getAttribute('data-base')) || 'https://wa.me/85268746147';
    return base + '?text=' + encodeURIComponent(text);
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function stickyBarHeight() {
    var bar = document.getElementById('tailor-sticky-wa');
    if (!bar) return 0;
    var style = window.getComputedStyle(bar);
    if (style.display === 'none' || style.visibility === 'hidden') return 0;
    return bar.getBoundingClientRect().height || 0;
  }

  function visibleBottom() {
    var limit = window.innerHeight - stickyBarHeight() - 8;
    var widget = document.querySelector('.contact-widget');
    if (!widget) return limit;
    var style = window.getComputedStyle(widget);
    if (style.display === 'none' || style.visibility === 'hidden') return limit;
    var top = widget.getBoundingClientRect().top;
    if (top > 0 && top < limit) limit = top - 8;
    return limit;
  }

  function scrollToEl(el) {
    if (!el) return;
    var header = 88;
    var rect = el.getBoundingClientRect();
    var top = window.scrollY + rect.top - header;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  function revealSummary() {
    var summary = document.getElementById('tailor-summary');
    if (!summary) return;
    var tail = document.getElementById('tailor-tweak') || summary.querySelector('.tailor-actions');
    var header = 88;
    var limit = visibleBottom();
    var available = limit - header;
    var height = summary.getBoundingClientRect().height;
    var behavior = reducedMotion() ? 'auto' : 'smooth';
    if (tail && height > available) {
      var rect = tail.getBoundingClientRect();
      var top = window.scrollY + rect.bottom - limit;
      window.scrollTo({ top: Math.max(0, top), behavior: behavior });
    } else {
      scrollToEl(summary);
    }
    summary.focus({ preventScroll: true });
  }

  function render() {
    var line = document.getElementById('tailor-summary-line');
    var summary = summaryLine();
    if (line) {
      line.textContent = summary || attr('data-empty');
      line.classList.toggle('is-empty', !summary);
    }

    var inspo = document.getElementById('tailor-inspo');
    var card = activeCard();
    if (inspo) {
      if (card) {
        inspo.hidden = false;
        inspo.textContent = card.getAttribute('data-title') || '';
      } else {
        inspo.hidden = true;
        inspo.textContent = '';
      }
    }

    root.querySelectorAll('.tailor-card').forEach(function (item) {
      var cue = item.querySelector('.tailor-cue');
      if (!cue) return;
      var on = item.getAttribute('aria-pressed') === 'true';
      cue.textContent = on ? attr('data-applied') : (cue.getAttribute('data-cue') || '');
    });

    var hint = document.getElementById('tailor-days-hint');
    var pill = buttons('days', true)[0];
    var pillText = pill ? clean(pill.textContent) : '';
    var cardDays = card ? (card.getAttribute('data-days-label') || '') : '';
    if (hint) {
      if (card && !state.daysTouched && cardDays && pillText && cardDays !== pillText) {
        hint.hidden = false;
        hint.textContent = attr('data-days-hint').replace('{card}', cardDays).replace('{pill}', pillText);
      } else {
        hint.hidden = true;
        hint.textContent = '';
      }
    }

    var flag = document.getElementById('tailor-extra-flag');
    if (flag) flag.hidden = extraLines().length === 0;

    var count = document.getElementById('tailor-pax-count');
    if (count) count.textContent = state.exactPax == null ? '—' : String(state.exactPax);
    var minus = document.getElementById('tailor-pax-minus');
    var plus = document.getElementById('tailor-pax-plus');
    if (minus) minus.disabled = state.exactPax === 1;
    if (plus) plus.disabled = state.exactPax === 30;

    var text = buildMessage();
    var picked = hasPick();
    var summaryBox = document.getElementById('tailor-summary');
    if (summaryBox) summaryBox.classList.toggle('is-ready', picked);
    var wa = document.getElementById('tailor-wa');
    if (wa) wa.href = waUrl(wa, text);
    var sticky = document.getElementById('tailor-sticky-wa');
    if (sticky) sticky.href = waUrl(sticky, picked ? text : genericInquiry());
    var mail = document.getElementById('tailor-mail');
    if (mail) {
      var email = mail.getAttribute('data-email') || 'vietnam@shenlongtravel.com';
      mail.href = 'mailto:' + email + '?subject=' + encodeURIComponent(attr('data-mail-subject')) + '&body=' + encodeURIComponent(text);
    }
  }

  root.querySelectorAll('.tailor-card').forEach(function (card) {
    card.addEventListener('click', function () {
      root.querySelectorAll('.tailor-card').forEach(function (item) {
        item.setAttribute('aria-pressed', 'false');
      });
      card.setAttribute('aria-pressed', 'true');
      state.daysTouched = false;
      setGroup('dest', (card.getAttribute('data-dest') || '').split(/\s+/));
      setGroup('days', [card.getAttribute('data-days') || '']);
      setGroup('vibe', (card.getAttribute('data-vibe') || '').split(/\s+/));
      setGroup('services', (card.getAttribute('data-services') || '').split(/\s+/));
      render();
      revealSummary();
    });
  });

  root.querySelectorAll('[data-group]').forEach(function (group) {
    var name = group.getAttribute('data-group');
    var multi = group.getAttribute('data-multi') === 'true';
    group.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') === 'true';
        if (name === 'days') state.daysTouched = true;
        if (name === 'pax') state.exactPax = null;
        if (multi) {
          btn.setAttribute('aria-pressed', on ? 'false' : 'true');
        } else if (on) {
          btn.setAttribute('aria-pressed', 'false');
        } else {
          group.querySelectorAll('button').forEach(function (item) {
            item.setAttribute('aria-pressed', 'false');
          });
          btn.setAttribute('aria-pressed', 'true');
        }
        render();
      });
    });
  });

  function rangeFor(n) {
    if (n <= 2) return 'p2';
    if (n <= 4) return 'p34';
    if (n <= 8) return 'p58';
    if (n <= 15) return 'p915';
    return 'p16';
  }

  var RANGE_LOW = { p2: 2, p34: 3, p58: 5, p915: 9, p16: 16 };

  function nudge(delta) {
    var next;
    if (state.exactPax != null) {
      next = state.exactPax + delta;
    } else {
      var pill = buttons('pax', true)[0];
      var key = pill ? pill.getAttribute('data-value') : '';
      var base = RANGE_LOW[key] || 2;
      next = delta < 0 ? base - 1 : base;
    }
    if (next < 1) next = 1;
    if (next > 30) next = 30;
    state.exactPax = next;
    setGroup('pax', [rangeFor(next)]);
    render();
  }

  var minusBtn = document.getElementById('tailor-pax-minus');
  var plusBtn = document.getElementById('tailor-pax-plus');
  if (minusBtn) minusBtn.addEventListener('click', function () { nudge(-1); });
  if (plusBtn) plusBtn.addEventListener('click', function () { nudge(1); });

  var moreBtn = document.getElementById('tailor-more-btn');
  var morePanel = document.getElementById('tailor-more-panel');
  if (moreBtn && morePanel) {
    moreBtn.addEventListener('click', function () {
      var open = moreBtn.getAttribute('aria-expanded') === 'true';
      moreBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      morePanel.hidden = open;
    });
  }

  ['tailor-arrive-date', 'tailor-arrive-time', 'tailor-arrive-airport', 'tailor-depart-date', 'tailor-depart-time', 'tailor-depart-airport', 'tailor-note'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  function fallbackCopy(value) {
    var ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, value.length);
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    if (ta.parentNode) ta.parentNode.removeChild(ta);
    return ok;
  }

  var copyBtn = document.getElementById('tailor-copy');
  var copyStatus = document.getElementById('tailor-copy-status');
  if (copyBtn) {
    var copyLabel = clean(copyBtn.textContent);
    var copyTimer = 0;
    copyBtn.addEventListener('click', function () {
      var text = buildMessage();
      function ok() {
        copyBtn.classList.add('is-done');
        copyBtn.textContent = copyBtn.getAttribute('data-done') || copyLabel;
        if (copyStatus) copyStatus.textContent = copyBtn.getAttribute('data-done') || '';
        window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          copyBtn.classList.remove('is-done');
          copyBtn.textContent = copyLabel;
          if (copyStatus) copyStatus.textContent = '';
        }, 2000);
      }
      function fail() {
        if (copyStatus) copyStatus.textContent = copyBtn.getAttribute('data-fail') || '';
        var pre = document.getElementById('tailor-copy-fallback');
        if (pre) {
          pre.hidden = false;
          pre.textContent = text;
        }
      }
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(ok, function () {
            if (fallbackCopy(text)) ok(); else fail();
          });
          return;
        }
      } catch (err) { /* 非安全環境改走 fallback */ }
      if (fallbackCopy(text)) ok(); else fail();
    });
  }

  function genRequestId() {
    var d = new Date();
    var ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'TR' + ymd + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function saveLead(channel) {
    if (typeof FIREBASE_READY === 'undefined' || !FIREBASE_READY || typeof db === 'undefined' || !db) return;
    var text = buildMessage();
    if (state.lastSaved === channel + '\n' + text) return;
    state.lastSaved = channel + '\n' + text;
    var card = activeCard();
    var data = {
      requestId: genRequestId(),
      source: 'tailor-itinerary',
      channel: channel,
      inspiration: card ? (card.getAttribute('data-title') || '') : '',
      days: daysLabel(),
      purposes: labels('vibe'),
      regions: labels('dest'),
      services: serviceLabels(),
      adults: paxLabel(),
      children: '',
      seniors: '',
      partyExact: state.exactPax == null ? '' : state.exactPax,
      arriveNotBooked: false,
      arriveDate: val('tailor-arrive-date'),
      arriveTime: val('tailor-arrive-time'),
      arriveAirport: val('tailor-arrive-airport'),
      arriveMonth: '',
      departNotBooked: false,
      departDate: val('tailor-depart-date'),
      departTime: val('tailor-depart-time'),
      departAirport: val('tailor-depart-airport'),
      departMonth: '',
      note: [summaryLine(), val('tailor-note')].filter(Boolean).join('\n'),
      summary: text,
      contactMethod: channel === 'email' ? 'Email' : 'WhatsApp',
      contact: channel === 'email' ? attr('data-email-contact') : attr('data-contact'),
      status: '待報價',
      lang: document.documentElement.lang || '',
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    db.collection('itineraryRequests').add(data).catch(function () {
      state.lastSaved = '';
    });
  }

  function onWhatsAppClick() { saveLead('whatsapp'); }

  var waLink = document.getElementById('tailor-wa');
  var stickyLink = document.getElementById('tailor-sticky-wa');
  var mailLink = document.getElementById('tailor-mail');
  if (waLink) waLink.addEventListener('click', onWhatsAppClick);
  if (stickyLink) stickyLink.addEventListener('click', onWhatsAppClick);
  if (mailLink) mailLink.addEventListener('click', function () { saveLead('email'); });

  var tweakLink = document.getElementById('tailor-tweak');
  if (tweakLink) {
    tweakLink.addEventListener('click', function (event) {
      var picker = document.getElementById('tailor-picker');
      if (!picker) return;
      event.preventDefault();
      scrollToEl(picker);
      picker.focus({ preventScroll: true });
    });
  }

  function fillAirports(names) {
    ['tailor-arrive-airport', 'tailor-depart-airport'].forEach(function (id) {
      var sel = document.getElementById(id);
      if (!sel) return;
      var current = sel.value;
      var blank = sel.options.length ? sel.options[0].text : '';
      var html = '<option value="">' + blank + '</option>';
      names.forEach(function (name) {
        var safe = String(name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        html += '<option value="' + safe + '">' + safe + '</option>';
      });
      sel.innerHTML = html;
      if (current) sel.value = current;
    });
  }

  if (typeof FIREBASE_READY !== 'undefined' && FIREBASE_READY && typeof db !== 'undefined' && db) {
    var hans = (document.documentElement.lang || '').toLowerCase().indexOf('hans') !== -1;
    db.collection('fastTrackServices').get().then(function (snap) {
      var opts = [];
      snap.forEach(function (doc) {
        var d = doc.data() || {};
        opts.push({ name: hans ? (d.nameSimp || d.nameHant || '') : (d.nameHant || ''), order: d.order || 0 });
      });
      opts = opts.filter(function (item) { return item.name; });
      if (!opts.length) return;
      opts.sort(function (a, b) { return a.order - b.order; });
      fillAirports(opts.map(function (item) { return item.name; }));
    }).catch(function () {});
  }

  render();
})();
