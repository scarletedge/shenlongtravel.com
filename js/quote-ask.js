/* 一鍵複製該頁詢價範本。剪貼簿 API 失敗時改走 execCommand，不把錯誤寫進主控台。 */
(function () {
  var btn = document.querySelector('.quote-ask-copy');
  if (!btn) return;

  var label = btn.textContent;
  var done = btn.getAttribute('data-done') || '已複製！';
  var timer = 0;

  function currentText() {
    return btn.getAttribute('data-template') || '';
  }

  function flash() {
    btn.classList.add('is-done');
    btn.textContent = done;
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
      btn.classList.remove('is-done');
      btn.textContent = label;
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

  btn.addEventListener('click', function () {
    var text = currentText();
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          flash();
        }, function () {
          if (fallbackCopy(text)) flash();
        });
        return;
      }
    } catch (err) {
      /* 部分瀏覽器在非安全環境會直接拋出，改走下面的 fallback */
    }
    if (fallbackCopy(text)) flash();
  });
})();

/* 詢價卡底部的低調入口。各頁 HTML 不改，避免和頁尾同步衝突。 */
(function () {
  var cards = document.querySelectorAll('.quote-ask');
  if (!cards.length) return;
  var hans = (document.documentElement.lang || '').toLowerCase().indexOf('hans') !== -1;
  var label = hans
    ? '需要一次询问多项服务？前往【快速组询价单】'
    : '需要一次詢問多項服務？前往【快速組詢價單】';
  if (!document.getElementById('quote-ask-more-style')) {
    var style = document.createElement('style');
    style.id = 'quote-ask-more-style';
    style.textContent = '.quote-ask-more{margin:12px 0 0;font-size:12.5px;line-height:1.65}.quote-ask-more a{color:var(--muted);border-bottom:1px solid rgba(107,98,85,.45)}.quote-ask-more a:hover{color:var(--gold-dark);border-bottom-color:var(--gold-dark)}';
    document.head.appendChild(style);
  }
  for (var i = 0; i < cards.length; i++) {
    if (cards[i].querySelector('.quote-ask-more')) continue;
    var p = document.createElement('p');
    p.className = 'quote-ask-more';
    var a = document.createElement('a');
    a.href = 'inquiry.html';
    a.textContent = label;
    p.appendChild(a);
    cards[i].appendChild(p);
  }
})();
