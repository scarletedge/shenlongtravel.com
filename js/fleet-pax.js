/* 包車列表：依人數推薦車款。不隱藏其他車型，只標徽章並捲到第一張推薦。 */
(function () {
  var panel = document.getElementById('pax-panel');
  if (!panel) return;

  var input = document.getElementById('pax-count');
  var summary = document.getElementById('pax-summary');
  var over = document.getElementById('pax-over');
  var clearBtn = document.getElementById('pax-clear');
  var quoteBtn = document.getElementById('pax-to-quote');
  var presets = panel.querySelectorAll('.pax-presets button[data-pax]');
  var steps = panel.querySelectorAll('.pax-step[data-pax-delta]');
  var hans = (document.documentElement.lang || '').toLowerCase().indexOf('hans') !== -1;
  var copy = hans ? {
    only: function (n, name) { return n + ' 人出行，推荐 ' + name + '，其余车型仍可比较。'; },
    both: function (n, a, b) { return n + ' 人出行：无行李推荐 ' + a + '，有行李推荐 ' + b + '。其余车型仍可比较。'; },
    plain: '无行李推荐',
    bag: '有行李推荐',
    solo: '推荐车款'
  } : {
    only: function (n, name) { return n + ' 人出行，推薦 ' + name + '，其餘車型仍可比較。'; },
    both: function (n, a, b) { return n + ' 人出行：無行李推薦 ' + a + '，有行李推薦 ' + b + '。其餘車型仍可比較。'; },
    plain: '無行李推薦',
    bag: '有行李推薦',
    solo: '推薦車款'
  };

  /* [最少人數, 最多人數, 無行李座位數, 有行李座位數]；有行李為 0 代表只推一款。 */
  var BANDS = [
    [1, 1, 4, 0],
    [2, 4, 4, 5],
    [5, 5, 5, 7],
    [6, 7, 7, 9],
    [8, 9, 9, 16],
    [10, 16, 16, 18],
    [17, 18, 18, 24],
    [19, 24, 24, 29],
    [25, 29, 29, 33],
    [30, 33, 33, 45],
    [34, 45, 45, 0]
  ];

  function parseCount(raw) {
    var text = String(raw == null ? '' : raw).trim();
    if (!/^\d+$/.test(text)) return null;
    var n = parseInt(text, 10);
    if (!n || n < 1) return null;
    return n;
  }

  function seatName(n) { return n + '人座'; }

  function cards() { return document.querySelectorAll('#vehicle-section .vcard[data-type]'); }

  function seatOf(card) {
    var match = /^(\d+)seat$/.exec(card.getAttribute('data-type') || '');
    return match ? parseInt(match[1], 10) : 0;
  }

  function cardBySeat(n) {
    var list = cards();
    for (var i = 0; i < list.length; i++) {
      if (seatOf(list[i]) === n) return list[i];
    }
    return null;
  }

  function bandFor(n) {
    for (var i = 0; i < BANDS.length; i++) {
      if (n >= BANDS[i][0] && n <= BANDS[i][1]) return BANDS[i];
    }
    return null;
  }

  function clearMarks() {
    var list = cards();
    for (var i = 0; i < list.length; i++) {
      list[i].classList.remove('is-pax-rec');
      list[i].removeAttribute('data-pax-role');
      var badge = list[i].querySelector('.pax-badge');
      if (badge && badge.parentNode) badge.parentNode.removeChild(badge);
    }
  }

  function mark(card, role, label) {
    if (!card) return;
    card.classList.add('is-pax-rec');
    card.setAttribute('data-pax-role', role);
    var badge = document.createElement('span');
    badge.className = 'pax-badge' + (role === 'bag' ? ' is-bag' : '');
    badge.textContent = label;
    card.appendChild(badge);
  }

  function headerOffset() {
    var header = document.querySelector('header');
    return (header ? header.getBoundingClientRect().height : 72) + 16;
  }

  function scrollToEl(el) {
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    if (top < 0) top = 0;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { reduce = false; }
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  function revealIfNeeded(el) {
    if (!el) return;
    var rect = el.getBoundingClientRect();
    var topLimit = headerOffset();
    if (rect.top >= topLimit && rect.bottom <= window.innerHeight - 12) return;
    scrollToEl(el);
  }

  function syncPresets(n) {
    for (var i = 0; i < presets.length; i++) {
      var value = parseInt(presets[i].getAttribute('data-pax'), 10);
      presets[i].setAttribute('aria-pressed', value === n ? 'true' : 'false');
    }
  }

  function apply(n, scrollNow) {
    clearMarks();
    syncPresets(n);
    if (clearBtn) clearBtn.hidden = n == null;
    if (n == null) {
      if (summary) { summary.hidden = true; summary.textContent = ''; }
      if (over) over.hidden = true;
      return null;
    }
    if (n > 45) {
      if (summary) { summary.hidden = true; summary.textContent = ''; }
      if (over) over.hidden = false;
      if (scrollNow) revealIfNeeded(over);
      return null;
    }
    if (over) over.hidden = true;
    var band = bandFor(n);
    if (!band || !summary) return null;
    var primary = cardBySeat(band[2]);
    var second = band[3] ? cardBySeat(band[3]) : null;
    if (second) {
      mark(primary, 'plain', copy.plain);
      mark(second, 'bag', copy.bag);
      summary.textContent = copy.both(n, seatName(band[2]), seatName(band[3]));
    } else {
      mark(primary, 'only', copy.solo);
      summary.textContent = copy.only(n, seatName(band[2]));
    }
    summary.hidden = false;
    if (scrollNow && primary) scrollToEl(primary);
    return primary;
  }

  function choose(n, scrollNow) {
    if (!input) return;
    input.value = n == null ? '' : String(n);
    apply(n, scrollNow);
  }

  if (input) {
    input.addEventListener('input', function () { apply(parseCount(input.value), false); });
    input.addEventListener('change', function () {
      var n = parseCount(input.value);
      if (n != null) input.value = String(n);
      apply(n, true);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var n = parseCount(input.value);
        if (n != null) input.value = String(n);
        apply(n, true);
      }
    });
    input.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
  }

  for (var p = 0; p < presets.length; p++) {
    presets[p].setAttribute('aria-pressed', 'false');
    presets[p].addEventListener('click', function (e) {
      var n = parseInt(e.currentTarget.getAttribute('data-pax'), 10);
      choose(n, true);
    });
  }

  for (var s = 0; s < steps.length; s++) {
    steps[s].addEventListener('click', function (e) {
      var delta = parseInt(e.currentTarget.getAttribute('data-pax-delta'), 10) || 0;
      var cur = parseCount(input && input.value) || 0;
      var next = cur + delta;
      if (next < 1) next = cur === 0 ? (delta > 0 ? 1 : 0) : 1;
      if (next > 199) next = 199;
      if (next < 1) choose(null, false);
      else choose(next, true);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      choose(null, false);
      if (input) input.focus();
    });
  }

  if (quoteBtn) {
    quoteBtn.addEventListener('click', function () {
      var quote = document.querySelector('#fee-info .quote-ask');
      scrollToEl(quote);
    });
  }
})();
