/* 簽證頁 3 秒資格與材料速查。
   簽證種類、適用情境、材料與辦理提醒只引用 visa.html / zh-cn/visa.html 已公開的句子，
   不新增價格、保證天數或頁面沒寫的護照規則。護照與出發日是否適用，一律改請客服確認。
   WhatsApp 與簽證頁快速聯絡列、行程頁 quote-ask 相同：https://wa.me/85268746147
   次要信箱與 quote-ask 的「或來信」相同：vietnam@shenlongtravel.com
   複製失敗時的備援對齊 js/quote-ask.js，不把錯誤寫進主控台。 */
(function () {
  var root = document.getElementById('visa-checker');
  if (!root || root.getAttribute('data-ready') === '1') return;
  root.setAttribute('data-ready', '1');

  var lang = (document.documentElement.lang || '').toLowerCase();
  var hans = lang.indexOf('hans') !== -1 || lang.indexOf('zh-cn') !== -1;
  var T = hans ? packHans() : packHant();

  var WA_BASE = 'https://wa.me/85268746147';
  var MAIL = 'vietnam@shenlongtravel.com';
  var assets = root.getAttribute('data-assets') || 'images';

  var result = document.getElementById('vc-result');
  if (!result) return;

  var state = { purpose: '', passport: '', timing: '' };
  var copyTimer = 0;
  var landTimer = 0;

  function packHant() {
    return {
      wait: '點完三題後，這裡會依本頁已公開內容整理建議方向與材料。',
      progress: '已選 {n}／3。三題都點完，就會整理結果。',
      picks: { purpose: '入境目的', passport: '護照／證件類型', timing: '出發時間' },
      purpose: {
        tourism: { name: '旅遊簽', scene: '一般觀光、短期停留，申請條件相對單純' },
        business: { name: '商務簽', scene: '考察、洽談、拜訪合作對象，通常需邀請函或商務證明' }
      },
      purposeLead: '對應您選的「{label}」：{name}。適用情境：{scene}。',
      materialsIntro: '以下只列本頁已經寫明的項目，可逐項勾選。',
      materialsFine: '實際依類型略有不同，諮詢階段會提供完整清單。',
      commonMaterials: [
        '護照正本（效期需符合規定）',
        '大頭照',
        '行程或商務邀請資料'
      ],
      businessMaterial: '邀請函或商務證明',
      evisaMaterials: ['兩張白底彩色照片（2吋）', '入境前先列印電子簽證文件'],
      headings: {
        direction: '建議辦理方向',
        materials: '必備材料清單',
        notes: '辦理提醒',
        also: '同頁還有',
        ask: '一鍵帶入詢問文案'
      },
      scroll: {
        evisa: '查看電子簽證詳細說明',
        approval: '查看批文簽證詳細說明',
        compare: '查看適用情境對照',
        paper: '查看另紙簽詳細說明',
        arrival: '查看落地簽證價目'
      },
      directions: {
        evisa: {
          name: '電子簽證（超划算）',
          anchor: 'visa-evisa',
          scene: '全球皆可線上申請，方便快捷，最長有效期限達90天。',
          notes: [
            '到達越南後可免費換取另紙簽，無需填寫額外表格。',
            '在拿到簽證後，請務必仔細核對個人資訊，確保無誤。',
            '將電子簽證列印在A4紙上，方便入出境時使用。',
            '攜帶電子簽印件、護照及照片到 Landing Visa 櫃檯。',
            '聽到工作人員叫名後，領取紙本簽證和護照。',
            '前往移民局櫃檯（Immigration）完成入境手續。'
          ]
        },
        approval: {
          name: '批文簽證（救命用）',
          anchor: 'visa-approval',
          scene: '適合緊急出發的遊客，只需1天即可拿到批文！',
          notes: [
            '到達越南後需排隊辦理落地簽，並支付25美元的額外費用。',
            '依申請時效與簽證類型而定，團隊會在諮詢時提供明確報價，不會臨時加價。'
          ]
        }
      },
      timingNote: {
        normal: '本頁寫：一般件 2–3 個工作天出簽。是否趕得及您的出發日，請向客服確認。',
        rush: '本頁寫：急件最快 1 天完成（另計費）。是否趕得及您的出發日，請向客服確認。'
      },
      passportNote: '您選擇的是「{label}」。本頁沒有依護照國別分開寫明適用條件，請用下方詢問文案，由客服依護照與出發日確認。',
      also: {
        normal: {
          name: '另紙簽（最方便）',
          anchor: 'visa-paper',
          scroll: 'paper',
          lines: [
            '直接通關，不用到達越南後才換取。',
            '需要透過旅行社代辦，或親自跑到領事館辦理，預留3～5天郵寄或取件時間。',
            '常見問題所列基本材料：護照正本（效期需符合規定）、大頭照與行程或商務邀請資料。'
          ]
        },
        rush: {
          name: '落地簽證',
          anchor: 'price-list',
          scroll: 'arrival',
          lines: [
            '價目表的「落地簽證」列有「1個工作日」與「當天出簽（11:00前送件）」。',
            '同表「電子簽證加急」列有「1個工作日（截止15:30）」「特急件・當天出簽（截止9:30）」「4小時加急（截止14:30）」。',
            '費用與是否適用您的護照，請向客服確認。'
          ]
        }
      },
      msgHello: '您好，我在升龍旅行社官網簽證頁，想確認辦理方向與材料。',
      msgPurpose: '入境目的：',
      msgPassport: '護照／證件類型：',
      msgTiming: '出發時間：',
      msgDirection: '頁面建議方向：',
      msgAsk: '請依我的護照與出發日確認是否適用，並協助核對材料。謝謝。',
      subject: '簽證代辦諮詢（簽證頁速查）',
      copy: '複製詢問內容',
      copied: '已複製！',
      wa: 'WhatsApp 直接詢問',
      mail: '或來信 ',
      reset: '重新選擇'
    };
  }

  function packHans() {
    return {
      wait: '点完三题后，这里会依本页已公开内容整理建议方向与材料。',
      progress: '已选 {n}／3。三题都点完，就会整理结果。',
      picks: { purpose: '入境目的', passport: '护照／证件类型', timing: '出发时间' },
      purpose: {
        tourism: { name: '旅游签', scene: '一般观光、短期停留，申请条件相对简单' },
        business: { name: '商务签', scene: '考察、洽谈、拜访合作对象，通常需邀请函或商务证明' }
      },
      purposeLead: '对应您选的「{label}」：{name}。适用情境：{scene}。',
      materialsIntro: '以下只列本页已经写明的项目，可逐项勾选。',
      materialsFine: '实际依类型略有不同，咨询阶段会提供完整清单。',
      commonMaterials: [
        '护照原件（有效期需符合规定）',
        '大头照',
        '行程或商务邀请资料'
      ],
      businessMaterial: '邀请函或商务证明',
      evisaMaterials: ['两张白底彩色照片（2寸）', '入境前先列印电子签证文件'],
      headings: {
        direction: '建议办理方向',
        materials: '必备材料清单',
        notes: '办理提醒',
        also: '同页还有',
        ask: '一键带入询问文案'
      },
      scroll: {
        evisa: '查看电子签证详细说明',
        approval: '查看批文签证详细说明',
        compare: '查看适用情境对照',
        paper: '查看另纸签详细说明',
        arrival: '查看落地签证价目'
      },
      directions: {
        evisa: {
          name: '电子签证（超划算）',
          anchor: 'visa-evisa',
          scene: '全球皆可线上申请，方便快捷，最长有效期限达90天。',
          notes: [
            '到达越南后可免费换取另纸签，无需填写额外表格。',
            '在拿到签证后，请务必仔细核对个人资讯，确保无误。',
            '将电子签证列印在A4纸上，方便入出境时使用。',
            '携带电子签印件、护照及照片到 Landing Visa 柜台。',
            '听到工作人员叫名后，领取纸本签证和护照。',
            '前往移民局柜台（Immigration）完成入境手续。'
          ]
        },
        approval: {
          name: '批文签证（救命用）',
          anchor: 'visa-approval',
          scene: '适合紧急出发的游客，只需1天即可拿到批文！',
          notes: [
            '到达越南后需排队办理落地签，并支付25美元的额外费用。',
            '依申请时效与签证类型而定，团队会在咨询时提供明确报价，不会临时加价。'
          ]
        }
      },
      timingNote: {
        normal: '本页写：一般件 2–3 个工作日出签。是否赶得及您的出发日，请向客服确认。',
        rush: '本页写：加急最快 1 天完成（另计费）。是否赶得及您的出发日，请向客服确认。'
      },
      passportNote: '您选择的是「{label}」。本页没有依护照国别分开写明适用条件，请用下方询问文案，由客服依护照与出发日确认。',
      also: {
        normal: {
          name: '另纸签（最方便）',
          anchor: 'visa-paper',
          scroll: 'paper',
          lines: [
            '直接通关，不用到达越南后才换取。',
            '需要透过旅行社代办，或亲自跑到领事馆办理，预留3～5天邮寄或取件时间。',
            '常见问题所列基本材料：护照原件（有效期需符合规定）、大头照与行程或商务邀请资料。'
          ]
        },
        rush: {
          name: '落地签证',
          anchor: 'price-list',
          scroll: 'arrival',
          lines: [
            '价目表的「落地签证」列有「1个工作日」与「当天出签（11:00前送件）」。',
            '同表「电子签证加急」列有「1个工作日（截止15:30）」「特急件・当天出签（截止9:30）」「4小时加急（截止14:30）」。',
            '费用与是否适用您的护照，请向客服确认。'
          ]
        }
      },
      msgHello: '您好，我在升龙旅行社官网签证页，想确认办理方向与材料。',
      msgPurpose: '入境目的：',
      msgPassport: '护照／证件类型：',
      msgTiming: '出发时间：',
      msgDirection: '页面建议方向：',
      msgAsk: '请依我的护照与出发日确认是否适用，并协助核对材料。谢谢。',
      subject: '签证代办咨询（签证页速查）',
      copy: '复制询问内容',
      copied: '已复制！',
      wa: 'WhatsApp 直接询问',
      mail: '或来信 ',
      reset: '重新选择'
    };
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function fill(template, map) {
    return template.replace(/\{(\w+)\}/g, function (_, key) {
      return map[key] != null ? map[key] : '';
    });
  }

  function pillLabel(q, value) {
    var btn = root.querySelector('.vc-pill[data-q="' + q + '"][data-value="' + value + '"]');
    return btn ? btn.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function selectedCount() {
    return (state.purpose ? 1 : 0) + (state.passport ? 1 : 0) + (state.timing ? 1 : 0);
  }

  function directionKey() {
    return state.timing === 'rush' ? 'approval' : 'evisa';
  }

  function materialsFor(key) {
    var list = T.commonMaterials.slice();
    if (state.purpose === 'business') list.push(T.businessMaterial);
    if (key === 'evisa') list = list.concat(T.evisaMaterials);
    return list;
  }

  function buildMessage(labels, directionName) {
    return [
      T.msgHello,
      T.msgPurpose + labels.purpose,
      T.msgPassport + labels.passport,
      T.msgTiming + labels.timing,
      T.msgDirection + directionName,
      T.msgAsk
    ].join('\n');
  }

  function jumpButton(text, anchor) {
    var btn = el('button', 'vc-jump', text);
    btn.type = 'button';
    btn.setAttribute('data-vc-scroll', anchor);
    return btn;
  }

  function showWait() {
    result.removeAttribute('data-direction');
    result.removeAttribute('data-purpose');
    result.removeAttribute('data-passport');
    result.removeAttribute('data-timing');
    result.innerHTML = '';
    var n = selectedCount();
    var text = n === 0 ? T.wait : fill(T.progress, { n: String(n) });
    result.appendChild(el('p', 'vc-wait', text));
  }

  function render() {
    if (!state.purpose || !state.passport || !state.timing) {
      showWait();
      return;
    }

    var key = directionKey();
    var dir = T.directions[key];
    var purpose = T.purpose[state.purpose];
    var labels = {
      purpose: pillLabel('purpose', state.purpose),
      passport: pillLabel('passport', state.passport),
      timing: pillLabel('timing', state.timing)
    };
    var message = buildMessage(labels, dir.name);
    var also = state.timing === 'rush' ? T.also.rush : T.also.normal;

    result.innerHTML = '';
    result.setAttribute('data-direction', key);
    result.setAttribute('data-purpose', state.purpose);
    result.setAttribute('data-passport', state.passport);
    result.setAttribute('data-timing', state.timing);

    var card = el('div', 'vc-card');

    var picks = el('ul', 'vc-picks');
    ['purpose', 'passport', 'timing'].forEach(function (q) {
      picks.appendChild(el('li', '', T.picks[q] + '：' + labels[q]));
    });
    card.appendChild(picks);

    card.appendChild(el('h3', '', T.headings.direction));
    var name = el('p', 'vc-direction', dir.name);
    name.id = 'vc-direction-name';
    card.appendChild(name);
    card.appendChild(el('p', 'vc-scene', dir.scene));
    card.appendChild(el('p', 'vc-purpose', fill(T.purposeLead, {
      label: labels.purpose,
      name: purpose.name,
      scene: purpose.scene
    })));
    var jumps = el('div', 'vc-jumps');
    jumps.appendChild(jumpButton(T.scroll[key], dir.anchor));
    jumps.appendChild(jumpButton(T.scroll.compare, 'visa-compare'));
    card.appendChild(jumps);

    card.appendChild(el('h3', '', T.headings.materials));
    card.appendChild(el('p', 'vc-fine', T.materialsIntro));
    var list = el('ul', 'vc-materials');
    list.id = 'vc-materials';
    materialsFor(key).forEach(function (item) {
      var li = el('li', '');
      var label = el('label', 'vc-check');
      var input = document.createElement('input');
      input.type = 'checkbox';
      label.appendChild(input);
      label.appendChild(el('span', '', item));
      li.appendChild(label);
      list.appendChild(li);
    });
    card.appendChild(list);
    card.appendChild(el('p', 'vc-fine', T.materialsFine));

    card.appendChild(el('h3', '', T.headings.notes));
    var notes = el('ul', 'vc-notes');
    notes.id = 'vc-notes';
    [T.timingNote[state.timing]].concat(dir.notes).concat([
      fill(T.passportNote, { label: labels.passport })
    ]).forEach(function (line) {
      notes.appendChild(el('li', '', line));
    });
    card.appendChild(notes);

    var aside = el('aside', 'vc-also');
    aside.id = 'vc-also';
    aside.appendChild(el('h3', '', T.headings.also));
    aside.appendChild(el('p', 'vc-direction', also.name));
    also.lines.forEach(function (line) {
      aside.appendChild(el('p', '', line));
    });
    aside.appendChild(jumpButton(T.scroll[also.scroll], also.anchor));
    card.appendChild(aside);

    card.appendChild(el('h3', '', T.headings.ask));
    var pre = el('pre', 'vc-message', message);
    pre.id = 'vc-message';
    card.appendChild(pre);

    var actions = el('div', 'vc-actions');
    var copyBtn = el('button', 'vc-btn vc-btn-copy', T.copy);
    copyBtn.type = 'button';
    copyBtn.id = 'vc-copy';
    copyBtn.setAttribute('data-vc-action', 'copy');
    actions.appendChild(copyBtn);

    var wa = el('a', 'vc-btn vc-btn-solid');
    wa.id = 'vc-wa';
    wa.target = '_blank';
    wa.rel = 'noopener noreferrer';
    wa.href = WA_BASE + '?text=' + encodeURIComponent(message);
    var logo = el('span', 'vc-wa-logo');
    var img = document.createElement('img');
    img.src = assets + '/icons/whatsapp.svg';
    img.alt = '';
    img.width = 16;
    img.height = 16;
    logo.appendChild(img);
    wa.appendChild(logo);
    wa.appendChild(document.createTextNode(T.wa));
    actions.appendChild(wa);
    card.appendChild(actions);

    var mailP = el('p', 'vc-mail');
    mailP.appendChild(document.createTextNode(T.mail));
    var mail = el('a', '', MAIL);
    mail.id = 'vc-mail';
    mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(message);
    mailP.appendChild(mail);
    card.appendChild(mailP);

    var reset = el('button', 'vc-reset', T.reset);
    reset.type = 'button';
    reset.setAttribute('data-vc-action', 'reset');
    card.appendChild(reset);

    result.appendChild(card);
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function scrollToId(id) {
    var target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    target.classList.add('vc-landed');
    window.clearTimeout(landTimer);
    landTimer = window.setTimeout(function () {
      target.classList.remove('vc-landed');
    }, 1800);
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

  function flash(btn) {
    var label = T.copy;
    btn.classList.add('is-done');
    btn.textContent = T.copied;
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      btn.classList.remove('is-done');
      btn.textContent = label;
    }, 2000);
  }

  function selectMessage() {
    var node = document.getElementById('vc-message');
    if (!node || !window.getSelection) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function copyMessage(btn) {
    var node = document.getElementById('vc-message');
    var text = node ? node.textContent : '';
    if (!text) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          flash(btn);
        }, function () {
          if (fallbackCopy(text)) flash(btn);
          else selectMessage();
        });
        return;
      }
    } catch (err) {
      /* 非安全環境會直接拋出，改走備援 */
    }
    if (fallbackCopy(text)) flash(btn);
    else selectMessage();
  }

  function clearPills() {
    var pills = root.querySelectorAll('.vc-pill');
    for (var i = 0; i < pills.length; i++) pills[i].setAttribute('aria-pressed', 'false');
  }

  root.addEventListener('click', function (event) {
    var pill = event.target.closest ? event.target.closest('.vc-pill') : null;
    if (pill && root.contains(pill)) {
      var q = pill.getAttribute('data-q');
      var value = pill.getAttribute('data-value');
      if (!q || !state.hasOwnProperty(q)) return;
      var group = root.querySelectorAll('.vc-pill[data-q="' + q + '"]');
      for (var i = 0; i < group.length; i++) group[i].setAttribute('aria-pressed', group[i] === pill ? 'true' : 'false');
      state[q] = value;
      render();
      return;
    }

    var jump = event.target.closest ? event.target.closest('[data-vc-scroll]') : null;
    if (jump && root.contains(jump)) {
      scrollToId(jump.getAttribute('data-vc-scroll'));
      return;
    }

    var actionBtn = event.target.closest ? event.target.closest('[data-vc-action]') : null;
    if (!actionBtn || !root.contains(actionBtn)) return;
    var action = actionBtn.getAttribute('data-vc-action');
    if (action === 'copy') {
      copyMessage(actionBtn);
      return;
    }
    if (action === 'reset') {
      state.purpose = '';
      state.passport = '';
      state.timing = '';
      clearPills();
      render();
    }
  });

  render();
})();
