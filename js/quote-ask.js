/* 一鍵複製該頁詢價範本。剪貼簿 API 失敗時改走 execCommand，不把錯誤寫進主控台。 */
(function () {
  var btn = document.querySelector('.quote-ask-copy');
  if (!btn) return;

  var label = btn.textContent;
  var done = btn.getAttribute('data-done') || '已複製！';
  var text = btn.getAttribute('data-template') || '';
  var timer = 0;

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
