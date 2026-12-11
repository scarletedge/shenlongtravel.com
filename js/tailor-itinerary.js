/* 私人定制行程：靈感卡 + 四步點選。
   摘要是一句第一人稱的話。WhatsApp 預填與複製用同一句，前面只加短招呼。
   玩法已經講到的服務（例如全程包車）只出現一次，不在服務裡再寫一遍。
   手機寬度 <=768：摘要的 WhatsApp 在畫面裡時藏起底部列，離開畫面才顯示；
   這一頁的圓形諮詢鈕在這個寬度隱藏。桌面不出現底部列。
   兩顆 WhatsApp 都走 saveLead，同一則內容不會連寫兩筆。
   點 WhatsApp 或電郵時，把需求寫進 itineraryRequests，寫入失敗也不擋聯絡。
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

  function destInfo() {
    var places = [];
    var unsure = false;
    buttons('dest', true).forEach(function (btn) {
      if (btn.getAttribute('data-value') === 'unsure') { unsure = true; return; }
      var name = clean(btn.getAttribute('data-brief') || btn.textContent);
      if (name) places.push(name);
    });
    return { places: places, unsure: unsure };
  }

  function daysAreUnset() {
    var pill = buttons('days', true)[0];
    if (!pill || pill.getAttribute('data-value') !== 'dunsure') return false;
    if (activeCard() && !state.daysTouched) return false;
    return true;
  }

  function carImpliedByStyle() {
    return buttons('vibe', true).some(function (btn) {
      return btn.getAttribute('data-value') === 'car';
    });
  }

  function carShortName() {
    var btn = root.querySelector('[data-group="services"] button[data-value="car"]');
    if (!btn) return '包車';
    return clean(btn.getAttribute('data-brief') || btn.getAttribute('data-short') || btn.textContent);
  }

  function vibeClause() {
    return buttons('vibe', true).filter(function (btn) {
      return btn.getAttribute('data-value') !== 'car';
    }).map(function (btn) {
      return clean(btn.getAttribute('data-brief') || btn.textContent);
    }).filter(Boolean).join('、');
  }

  function serviceClause() {
    var nouns = [];
    var flight = false;
    var wantCar = carImpliedByStyle();
    buttons('services', true).forEach(function (btn) {
      var value = btn.getAttribute('data-value');
      if (value === 'flight') { flight = true; return; }
      if (value === 'car') { wantCar = true; return; }
      var name = clean(btn.getAttribute('data-brief') || btn.getAttribute('data-short') || btn.textContent);
      if (name) nouns.push(name);
    });
    if (wantCar) {
      nouns.push(carImpliedByStyle() ? (attr('data-car-full') || '全程包車') : carShortName());
    }
    if (!nouns.length) return flight ? (attr('data-flight-only') || '') : '';
    var clause = (attr('data-need') || '需要') + nouns.join('、');
    if (flight) clause += '，' + (attr('data-flight-also') || '');
    return clause;
  }

  function summaryLine() {
    var dest = destInfo();
    var unsetDays = daysAreUnset();
    var days = unsetDays ? '' : daysLabel();
    var pax = paxLabel();
    var vibe = vibeClause();
    var services = serviceClause();
    if (!dest.places.length && !dest.unsure && !days && !unsetDays && !pax && !vibe && !services) return '';

    var who = pax ? ((attr('data-we') || '我們') + ' ' + pax) : (attr('data-i') || '我');
    var go = attr('data-go') || '想去';
    var play = attr('data-play') || '玩';
    var chunks = [];

    if (dest.places.length) {
      var head = who + go + dest.places.join('、');
      if (days) head += play + ' ' + days;
      chunks.push(head);
      if (dest.unsure) chunks.push(attr('data-dest-also'));
    } else if (dest.unsure) {
      if (days) {
        chunks.push(who + play + ' ' + days);
        chunks.push(attr('data-dest-open'));
      } else {
        chunks.push(who + (attr('data-ask') || ''));
      }
    } else {
      var fallback = who + go + (attr('data-place') || '');
      if (days) fallback += play + ' ' + days;
      chunks.push(fallback);
    }

    if (unsetDays) chunks.push(attr('data-days-open'));
    if (vibe) chunks.push(vibe);
    if (services) chunks.push(services);
    return chunks.filter(Boolean).join('，') + '。';
  }

  function titleRepeatsDestination(title) {
    if (!title) return false;
    return destInfo().places.some(function (name) {
      if (title.indexOf(name) !== -1) return true;
      return name.split('・').some(function (part) {
        part = clean(part);
        return part.length >= 2 && title.indexOf(part) !== -1;
      });
    });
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

  function withStop(text) {
    text = clean(text);
    if (!text) return '';
    return /[。！？.!?]$/.test(text) ? text : text + '。';
  }

  function buildMessage() {
    var greet = attr('data-greet') || '你好，';
    var sentence = summaryLine();
    var core = sentence ? (greet + sentence) : (greet + withStop(attr('data-bare')));
    var extra = extraLines();
    if (extra.length) core += '\n\n' + extra.join('\n');
    return core;
  }

  function hasPick() {
    if (activeCard()) return true;
    if (state.exactPax != null) return true;
    if (labels('dest').length || labels('days').length || labels('pax').length || labels('vibe').length || serviceLabels().length) return true;
    return extraLines().length > 0;
  }

  function genericInquiry() {
    var greet = attr('data-greet') || '你好，';
    return greet + withStop(attr('data-bare'));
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
      var title = card ? (card.getAttribute('data-title') || '') : '';
      if (title && !titleRepeatsDestination(title)) {
        inspo.hidden = false;
        inspo.textContent = title;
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
      briefText: summaryLine(),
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

  function bindOneWhatsApp() {
    var wa = document.getElementById('tailor-wa');
    var sticky = document.getElementById('tailor-sticky-wa');
    if (!wa || !sticky || !('IntersectionObserver' in window)) return;
    var mobileQuery = window.matchMedia('(max-width: 768px)');
    var inView = false;
    function apply() {
      sticky.classList.toggle('is-hidden', !!(mobileQuery.matches && inView));
    }
    var observer = new IntersectionObserver(function (entries) {
      inView = entries.some(function (entry) { return entry.isIntersecting; });
      apply();
    }, { threshold: 0 });
    observer.observe(wa);
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', apply);
    else if (mobileQuery.addListener) mobileQuery.addListener(apply);
    apply();
  }

  bindOneWhatsApp();
  render();
})();
