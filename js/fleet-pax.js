/* 包車列表：依人數只顯示推薦車款。清除或清空人數後恢復全部車型。 */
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
    same: function (n, name) { return n + ' 人推荐：' + name + '（无行李／有行李皆适合）。'; },
    pair: function (n, a, b) { return n + ' 人推荐：' + a + '（无行李）、' + b + '（有行李）。'; },
    plain: '无行李推荐',
    bag: '有行李推荐',
    sameBadge: '无行李／有行李皆适合'
  } : {
    same: function (n, name) { return n + ' 人推薦：' + name + '（無行李／有行李皆適合）。'; },
    pair: function (n, a, b) { return n + ' 人推薦：' + a + '（無行李）、' + b + '（有行李）。'; },
    plain: '無行李推薦',
    bag: '有行李推薦',
    sameBadge: '無行李／有行李皆適合'
  };

  /* 實際載客上限（不含司機）：[座位數, 無行李上限, 有行李上限]。取最小且上限 >= 人數的車款。 */
  var CARS = [
    [4, 3, 2],
    [5, 4, 3],
    [7, 6, 5],
    [9, 8, 8],
    [16, 15, 12],
    [18, 17, 15],
    [24, 23, 20],
    [29, 28, 26],
    [33, 32, 32],
    [45, 44, 44]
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

  function smallestSeat(kind, n) {
    var col = kind === 'bag' ? 2 : 1;
    for (var i = 0; i < CARS.length; i++) {
      if (CARS[i][col] >= n) return CARS[i][0];
    }
    return 0;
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

  /* seats 為 null 時顯示全部；空陣列則全部隱藏。 */
  function showOnly(seats) {
    var list = cards();
    for (var i = 0; i < list.length; i++) {
      var keep = seats == null || seats.indexOf(seatOf(list[i])) !== -1;
      list[i].classList.toggle('is-pax-hidden', !keep);
      if (keep) list[i].removeAttribute('hidden');
      else list[i].setAttribute('hidden', '');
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
      showOnly(null);
      if (summary) { summary.hidden = true; summary.textContent = ''; }
      if (over) over.hidden = true;
      return null;
    }
    if (n > 44) {
      showOnly([]);
      if (summary) { summary.hidden = true; summary.textContent = ''; }
      if (over) over.hidden = false;
      if (scrollNow) scrollToEl(over || document.getElementById('vehicle-section'));
      return null;
    }
    if (over) over.hidden = true;
    var plainSeat = smallestSeat('plain', n);
    var bagSeat = smallestSeat('bag', n);
    if (!plainSeat || !bagSeat || !summary) return null;
    var shown = plainSeat === bagSeat ? [plainSeat] : [plainSeat, bagSeat];
    showOnly(shown);
    var primary = cardBySeat(plainSeat);
    if (plainSeat === bagSeat) {
      mark(primary, 'both', copy.sameBadge);
      summary.textContent = copy.same(n, seatName(plainSeat));
    } else {
      mark(primary, 'plain', copy.plain);
      mark(cardBySeat(bagSeat), 'bag', copy.bag);
      summary.textContent = copy.pair(n, seatName(plainSeat), seatName(bagSeat));
    }
    summary.hidden = false;
    if (scrollNow) {
      var grid = document.querySelector('#vehicle-section .vcard-grid');
      scrollToEl(grid || document.getElementById('vehicle-section') || primary);
    }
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
