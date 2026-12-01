/* 快速組詢價單：只在瀏覽器組裝文字，不送出、不儲存。
   聯絡方式與 js/quote-ask.js 所服務的詢價卡相同：
   WhatsApp https://wa.me/85268746147（可帶文字）
   LINE https://line.me/ti/p/tg6LUFsHGD
   企業微信 https://work.weixin.qq.com/kfid/kfcf51e145c6ff71335
   Zalo https://zalo.me/84975898625
   電郵 vietnam@shenlongtravel.com
   車型上限與 js/fleet-pax.js 的 10 款車一致（座位數, 無行李, 有行李）。 */
(function () {
  var root = document.getElementById('ib-form');
  if (!root) return;

  var hans = (document.documentElement.lang || '').toLowerCase().indexOf('hans') !== -1;
  var t = hans ? {
    hello: '您好，我想向升龙旅行社询问以下安排，请协助报价。',
    dest: '目的地：',
    date: '预计出发：',
    days: '天数：',
    dayUnit: '天',
    pax: '同行人数：',
    person: '人',
    bags: '大件行李：',
    bagYes: '有',
    bagNo: '无',
    bagYesLong: '有大件行李',
    bagNoLong: '无大件行李',
    plainWord: '无行李',
    bagWord: '有行李',
    carLabel: '车型参考：',
    services: '需要服务：',
    note: '补充：',
    disclaimer: '以上为初步需求整理，不含价格与承诺，实际安排以客服确认为准。',
    carWait: '填入人数后，这里会依官网已公布的载客上限显示建议车型。只供参考，不是报价，也不保证有车。',
    carOver: function (n) { return n + ' 人已超过单车上限（45人座无行李、有行李皆为 44 人）。请拆成多台车，由客服依人数协助安排。'; },
    carOverLine: '超过单车 44 人上限，需拆成多台车，请客服协助安排（仅供参考）',
    carOne: function (n, bagLabel, seat, cap, capLabel) {
      return n + ' 人、' + bagLabel + '：建议参考 ' + seat + '人座（' + capLabel + '可坐 ' + cap + ' 人）。依官网载客上限试算，不是报价，实际车型由客服确认。';
    },
    carOneLine: function (seat, bagLabel, cap) {
      return seat + '人座（' + bagLabel + '，官网载客上限 ' + cap + ' 人，仅供参考）';
    },
    carSame: function (n, seat, plainCap, bagCap) {
      return n + ' 人：无行李、有行李都可参考 ' + seat + '人座（无行李可坐 ' + plainCap + ' 人，有行李可坐 ' + bagCap + ' 人）。依官网载客上限试算，不是报价。';
    },
    carSameLine: function (seat, plainCap, bagCap) {
      return seat + '人座（无行李可坐 ' + plainCap + ' 人、有行李可坐 ' + bagCap + ' 人，仅供参考）';
    },
    carBoth: function (n, ps, pc, bs, bc) {
      return n + ' 人：无大件行李可参考 ' + ps + '人座（可坐 ' + pc + ' 人）；有大件行李可参考 ' + bs + '人座（可坐 ' + bc + ' 人）。依官网载客上限试算，不是报价。';
    },
    carBothLine: function (ps, pc, bs, bc) {
      return '无大件行李 ' + ps + '人座（上限 ' + pc + ' 人）、有大件行李 ' + bs + '人座（上限 ' + bc + ' 人），仅供参考';
    },
    limitItem: function (seat, plain, bag) {
      return seat + '人座：无行李 ' + plain + ' 人／有行李 ' + bag + ' 人';
    },
    copy: '复制询价内容',
    copied: '已复制'
  } : {
    hello: '您好，我想向升龍旅行社詢問以下安排，請協助報價。',
    dest: '目的地：',
    date: '預計出發：',
    days: '天數：',
    dayUnit: '天',
    pax: '同行人數：',
    person: '人',
    bags: '大件行李：',
    bagYes: '有',
    bagNo: '無',
    bagYesLong: '有大件行李',
    bagNoLong: '無大件行李',
    plainWord: '無行李',
    bagWord: '有行李',
    carLabel: '車型參考：',
    services: '需要服務：',
    note: '補充：',
    disclaimer: '以上為初步需求整理，不含價格與承諾，實際安排以客服確認為準。',
    carWait: '填入人數後，這裡會依官網已公布的載客上限顯示建議車型。只供參考，不是報價，也不保證有車。',
    carOver: function (n) { return n + ' 人已超過單車上限（45人座無行李、有行李皆為 44 人）。請拆成多台車，由客服依人數協助安排。'; },
    carOverLine: '超過單車 44 人上限，需拆成多台車，請客服協助安排（僅供參考）',
    carOne: function (n, bagLabel, seat, cap, capLabel) {
      return n + ' 人、' + bagLabel + '：建議參考 ' + seat + '人座（' + capLabel + '可坐 ' + cap + ' 人）。依官網載客上限試算，不是報價，實際車型由客服確認。';
    },
    carOneLine: function (seat, bagLabel, cap) {
      return seat + '人座（' + bagLabel + '，官網載客上限 ' + cap + ' 人，僅供參考）';
    },
    carSame: function (n, seat, plainCap, bagCap) {
      return n + ' 人：無行李、有行李都可參考 ' + seat + '人座（無行李可坐 ' + plainCap + ' 人，有行李可坐 ' + bagCap + ' 人）。依官網載客上限試算，不是報價。';
    },
    carSameLine: function (seat, plainCap, bagCap) {
      return seat + '人座（無行李可坐 ' + plainCap + ' 人、有行李可坐 ' + bagCap + ' 人，僅供參考）';
    },
    carBoth: function (n, ps, pc, bs, bc) {
      return n + ' 人：無大件行李可參考 ' + ps + '人座（可坐 ' + pc + ' 人）；有大件行李可參考 ' + bs + '人座（可坐 ' + bc + ' 人）。依官網載客上限試算，不是報價。';
    },
    carBothLine: function (ps, pc, bs, bc) {
      return '無大件行李 ' + ps + '人座（上限 ' + pc + ' 人）、有大件行李 ' + bs + '人座（上限 ' + bc + ' 人），僅供參考';
    },
    limitItem: function (seat, plain, bag) {
      return seat + '人座：無行李 ' + plain + ' 人／有行李 ' + bag + ' 人';
    },
    copy: '複製詢價內容',
    copied: '已複製'
  };

  var CARS = [
    { seat: 4, plain: 3, bag: 2 },
    { seat: 5, plain: 4, bag: 3 },
    { seat: 7, plain: 6, bag: 5 },
    { seat: 9, plain: 8, bag: 8 },
    { seat: 16, plain: 15, bag: 12 },
    { seat: 18, plain: 17, bag: 15 },
    { seat: 24, plain: 23, bag: 20 },
    { seat: 29, plain: 28, bag: 26 },
    { seat: 33, plain: 32, bag: 32 },
    { seat: 45, plain: 44, bag: 44 }
  ];

  var citiesBox = document.getElementById('ib-cities');
  var daysBox = document.getElementById('ib-days');
  var bagsBox = document.getElementById('ib-bags');
  var servicesBox = document.getElementById('ib-services');
  var otherWrap = document.getElementById('ib-city-other-wrap');
  var otherInput = document.getElementById('ib-city-other');
  var customWrap = document.getElementById('ib-days-custom-wrap');
  var customInput = document.getElementById('ib-days-custom');
  var dateInput = document.getElementById('ib-date');
  var paxInput = document.getElementById('ib-pax');
  var noteInput = document.getElementById('ib-note');
  var carBox = document.getElementById('ib-car');
  var output = document.getElementById('ib-output');
  var copyBtn = document.getElementById('ib-copy');
  var wa = document.getElementById('ib-wa');
  var mail = document.getElementById('ib-mail');
  var limits = document.getElementById('ib-limits');
  var copyTimer = 0;

  function parseCount(raw, max) {
    var text = String(raw == null ? '' : raw).trim();
    if (!/^\d+$/.test(text)) return 0;
    var n = parseInt(text, 10);
    if (!n || n < 1) return 0;
    if (max && n > max) return max;
    return n;
  }

  function smallest(kind, n) {
    var key = kind === 'bag' ? 'bag' : 'plain';
    for (var i = 0; i < CARS.length; i++) {
      if (CARS[i][key] >= n) return CARS[i];
    }
    return null;
  }

  function suggest(n, bags) {
    if (!n) return { ui: t.carWait, line: '', state: 'wait' };
    if (n > 44) return { ui: t.carOver(n), line: t.carOverLine, state: 'over' };
    var plain = smallest('plain', n);
    var bag = smallest('bag', n);
    if (!plain || !bag) return { ui: t.carWait, line: '', state: 'wait' };
    if (bags === 'yes') {
      return {
        ui: t.carOne(n, t.bagYesLong, bag.seat, bag.bag, t.bagWord),
        line: t.carOneLine(bag.seat, t.bagYesLong, bag.bag),
        state: 'ready'
      };
    }
    if (bags === 'no') {
      return {
        ui: t.carOne(n, t.bagNoLong, plain.seat, plain.plain, t.plainWord),
        line: t.carOneLine(plain.seat, t.bagNoLong, plain.plain),
        state: 'ready'
      };
    }
    if (plain.seat === bag.seat) {
      return {
        ui: t.carSame(n, plain.seat, plain.plain, bag.bag),
        line: t.carSameLine(plain.seat, plain.plain, bag.bag),
        state: 'ready'
      };
    }
    return {
      ui: t.carBoth(n, plain.seat, plain.plain, bag.seat, bag.bag),
      line: t.carBothLine(plain.seat, plain.plain, bag.seat, bag.bag),
      state: 'ready'
    };
  }

  function selectedButtons(box) {
    if (!box) return [];
    return box.querySelectorAll('button[aria-pressed="true"]');
  }

  function cityNames() {
    var names = [];
    var buttons = selectedButtons(citiesBox);
    for (var i = 0; i < buttons.length; i++) {
      if (buttons[i].getAttribute('data-city') === 'other') {
        var extra = otherInput ? otherInput.value.trim() : '';
        names.push(extra ? (buttons[i].textContent.trim() + '（' + extra + '）') : buttons[i].textContent.trim());
      } else {
        names.push(buttons[i].textContent.trim());
      }
    }
    return names;
  }

  function serviceNames() {
    var names = [];
    var buttons = selectedButtons(servicesBox);
    for (var i = 0; i < buttons.length; i++) names.push(buttons[i].textContent.trim());
    return names;
  }

  function dayCount() {
    var pressed = daysBox ? daysBox.querySelector('button[aria-pressed="true"]') : null;
    if (!pressed) return 0;
    if (pressed.getAttribute('data-days') === 'custom') return parseCount(customInput && customInput.value, 90);
    return parseCount(pressed.getAttribute('data-days'), 90);
  }

  function bagChoice() {
    var pressed = bagsBox ? bagsBox.querySelector('button[aria-pressed="true"]') : null;
    return pressed ? (pressed.getAttribute('data-bags') || '') : '';
  }

  function formatDate(iso) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!match) return '';
    return match[1] + '年' + Number(match[2]) + '月' + Number(match[3]) + '日';
  }

  function buildMessage() {
    var lines = [t.hello];
    var cities = cityNames();
    var services = serviceNames();
    var days = dayCount();
    var pax = parseCount(paxInput && paxInput.value, 199);
    var bags = bagChoice();
    var when = formatDate(dateInput && dateInput.value);
    var note = noteInput ? noteInput.value.replace(/\r\n/g, '\n').trim() : '';
    var car = suggest(pax, bags);
    if (cities.length) lines.push(t.dest + cities.join('、'));
    if (when) lines.push(t.date + when);
    if (days) lines.push(t.days + days + t.dayUnit);
    if (pax) lines.push(t.pax + pax + t.person);
    if (bags === 'yes' || bags === 'no') lines.push(t.bags + (bags === 'yes' ? t.bagYes : t.bagNo));
    if (car.line) lines.push(t.carLabel + car.line);
    if (services.length) lines.push(t.services + services.join('、'));
    if (note) lines.push(t.note + note);
    lines.push('');
    lines.push(t.disclaimer);
    return { text: lines.join('\n'), car: car };
  }

  function render() {
    var built = buildMessage();
    if (output) output.textContent = built.text;
    if (carBox) {
      carBox.textContent = built.car.ui;
      carBox.setAttribute('data-state', built.car.state);
    }
    if (wa) {
      var base = wa.getAttribute('data-base') || 'https://wa.me/85268746147';
      wa.href = base + '?text=' + encodeURIComponent(built.text);
    }
    if (mail) {
      var email = mail.getAttribute('data-email') || 'vietnam@shenlongtravel.com';
      mail.href = 'mailto:' + email;
    }
    return built.text;
  }

  function setPressed(btn, on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function syncExtras() {
    var otherOn = false;
    var otherBtn = citiesBox && citiesBox.querySelector('button[data-city="other"]');
    if (otherBtn) otherOn = otherBtn.getAttribute('aria-pressed') === 'true';
    if (otherWrap) {
      if (otherOn) otherWrap.removeAttribute('hidden');
      else otherWrap.setAttribute('hidden', '');
    }
    var customOn = false;
    var customBtn = daysBox && daysBox.querySelector('button[data-days="custom"]');
    if (customBtn) customOn = customBtn.getAttribute('aria-pressed') === 'true';
    if (customWrap) {
      if (customOn) customWrap.removeAttribute('hidden');
      else customWrap.setAttribute('hidden', '');
    }
  }

  if (citiesBox) {
    citiesBox.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || !citiesBox.contains(btn)) return;
      setPressed(btn, btn.getAttribute('aria-pressed') !== 'true');
      syncExtras();
      render();
    });
  }

  if (servicesBox) {
    servicesBox.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || !servicesBox.contains(btn)) return;
      setPressed(btn, btn.getAttribute('aria-pressed') !== 'true');
      render();
    });
  }

  function bindSingle(box) {
    if (!box) return;
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn || !box.contains(btn)) return;
      var was = btn.getAttribute('aria-pressed') === 'true';
      var all = box.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) setPressed(all[i], false);
      if (!was) setPressed(btn, true);
      syncExtras();
      render();
    });
  }
  bindSingle(daysBox);
  bindSingle(bagsBox);

  function bindCount(input, max) {
    if (!input) return;
    input.addEventListener('input', function () {
      var n = parseCount(input.value, max);
      if (input.value.trim() && n && String(n) !== String(parseInt(input.value, 10))) input.value = String(n);
      render();
    });
    input.addEventListener('wheel', function (e) { e.preventDefault(); }, { passive: false });
  }
  bindCount(paxInput, 199);
  bindCount(customInput, 90);

  [dateInput, otherInput, noteInput].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', render);
  });

  root.addEventListener('submit', function (e) { e.preventDefault(); });

  if (limits) {
    for (var i = 0; i < CARS.length; i++) {
      var li = document.createElement('li');
      li.textContent = t.limitItem(CARS[i].seat, CARS[i].plain, CARS[i].bag);
      limits.appendChild(li);
    }
  }

  function flashCopy() {
    if (!copyBtn) return;
    copyBtn.classList.add('is-done');
    copyBtn.textContent = t.copied;
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      copyBtn.classList.remove('is-done');
      copyBtn.textContent = t.copy;
    }, 2000);
  }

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

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = render();
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(function () {
            flashCopy();
          }, function () {
            if (fallbackCopy(text)) flashCopy();
          });
          return;
        }
      } catch (err) {
        /* 非安全環境會直接拋出，改走 fallback */
      }
      if (fallbackCopy(text)) flashCopy();
    });
  }

  syncExtras();
  render();
})();
