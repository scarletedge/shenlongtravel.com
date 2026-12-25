/* 包車列表頁頂詢價列：選填城市、人數、日期；按鈕捲到頁底詢價區，並把已填內容寫進複製範本。不送出、不開通訊軟體。 */
(function () {
  var bar = document.getElementById('fleet-inquiry-bar');
  if (!bar) return;

  var citySelect = document.getElementById('fleet-inquiry-city');
  var paxInput = document.getElementById('fleet-inquiry-pax');
  var dateInput = document.getElementById('fleet-inquiry-date');
  var goBtn = document.getElementById('fleet-inquiry-go');
  var pagePax = document.getElementById('pax-count');
  var copyBtn = document.querySelector('.quote-ask-copy');
  var waLink = document.querySelector('.quote-ask-btn[href*="wa.me"]');
  var cityCards = document.querySelectorAll('button.city-card-v2');
  var hans = (document.documentElement.lang || '').toLowerCase().indexOf('hans') !== -1;
  var CITY_NAMES = hans
    ? { danang: '岘港', hanoi: '河内', hcmc: '胡志明', nhatrang: '芽庄', phuquoc: '富国岛', dalat: '大叻' }
    : { danang: '峴港', hanoi: '河內', hcmc: '胡志明', nhatrang: '芽莊', phuquoc: '富國島', dalat: '大叻' };
  var baseTemplate = copyBtn ? (copyBtn.getAttribute('data-template') || '') : '';
  var baseWaText = '';
  var syncingPax = false;

  if (waLink) {
    try {
      baseWaText = new URL(waLink.getAttribute('href'), location.href).searchParams.get('text') || '';
    } catch (err) {
      baseWaText = '';
    }
  }

  function parseCount(raw) {
    var text = String(raw == null ? '' : raw).trim();
    if (!/^\d+$/.test(text)) return null;
    var n = parseInt(text, 10);
    if (!n || n < 1) return null;
    return n;
  }

  function selectedCityName() {
    if (!citySelect) return '';
    var code = citySelect.value;
    return (code && CITY_NAMES[code]) ? CITY_NAMES[code] : '';
  }

  function selectedPax() {
    return parseCount(paxInput && paxInput.value);
  }

  function selectedDate() {
    var value = dateInput ? String(dateInput.value || '').trim() : '';
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  }

  function fillInquiryText(base) {
    var text = String(base || '');
    var city = selectedCityName();
    var pax = selectedPax();
    var date = selectedDate();
    if (city) {
      text = text.replace(/城市：\s*，/, '城市：' + city + '，');
    }
    if (date) {
      text = text.replace(/日期：\s*，/, '日期：' + date + '，');
    }
    if (pax != null) {
      text = text.replace(/人數：\s*人/, '人數：' + pax + ' 人');
      text = text.replace(/人数：\s*人/, '人数：' + pax + ' 人');
    }
    return text;
  }

  function applyInquiryText() {
    if (copyBtn && baseTemplate) {
      copyBtn.setAttribute('data-template', fillInquiryText(baseTemplate));
    }
    if (waLink && baseWaText) {
      try {
        var url = new URL(waLink.getAttribute('href'), location.href);
        url.searchParams.set('text', fillInquiryText(baseWaText));
        waLink.setAttribute('href', url.toString());
      } catch (err) {}
    }
  }

  function headerOffset() {
    var header = document.querySelector('header');
    return (header ? header.getBoundingClientRect().height : 72) + 16;
  }

  function scrollToQuote() {
    var quote = document.querySelector('#fee-info .quote-ask') || document.querySelector('.quote-ask');
    if (!quote) return;
    var top = quote.getBoundingClientRect().top + window.pageYOffset - headerOffset();
    if (top < 0) top = 0;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { reduce = false; }
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  function syncPaxToPage() {
    if (!pagePax || !paxInput || syncingPax) return;
    var n = selectedPax();
    var next = n == null ? '' : String(n);
    if (pagePax.value === next) return;
    syncingPax = true;
    pagePax.value = next;
    pagePax.dispatchEvent(new Event('input', { bubbles: true }));
    syncingPax = false;
  }

  function syncPaxFromPage() {
    if (!pagePax || !paxInput || syncingPax) return;
    var n = parseCount(pagePax.value);
    var next = n == null ? '' : String(n);
    if (paxInput.value === next) return;
    syncingPax = true;
    paxInput.value = next;
    syncingPax = false;
    applyInquiryText();
  }

  function activeCityCode() {
    for (var i = 0; i < cityCards.length; i++) {
      if (cityCards[i].classList.contains('active') || cityCards[i].getAttribute('aria-pressed') === 'true') {
        return cityCards[i].getAttribute('data-city') || '';
      }
    }
    return '';
  }

  function syncCityFromCards() {
    if (!citySelect) return;
    var code = activeCityCode();
    if (citySelect.value === code) return;
    citySelect.value = CITY_NAMES[code] ? code : '';
    applyInquiryText();
  }

  if (citySelect) {
    citySelect.addEventListener('change', applyInquiryText);
  }
  if (paxInput) {
    paxInput.addEventListener('input', function () {
      syncPaxToPage();
      applyInquiryText();
    });
    paxInput.addEventListener('change', function () {
      var n = selectedPax();
      paxInput.value = n == null ? '' : String(n);
      syncPaxToPage();
      applyInquiryText();
    });
  }
  if (dateInput) {
    dateInput.addEventListener('input', applyInquiryText);
    dateInput.addEventListener('change', applyInquiryText);
  }
  if (pagePax) {
    pagePax.addEventListener('input', syncPaxFromPage);
    pagePax.addEventListener('change', syncPaxFromPage);
  }

  for (var i = 0; i < cityCards.length; i++) {
    cityCards[i].addEventListener('click', function () {
      window.setTimeout(syncCityFromCards, 0);
    });
  }

  if (goBtn) {
    goBtn.addEventListener('click', function () {
      applyInquiryText();
      scrollToQuote();
    });
  }

  var fromUrl = '';
  try { fromUrl = new URLSearchParams(location.search).get('city') || ''; } catch (err) { fromUrl = ''; }
  if (citySelect && fromUrl && CITY_NAMES[fromUrl]) citySelect.value = fromUrl;
  else syncCityFromCards();
  if (pagePax && parseCount(pagePax.value) != null) syncPaxFromPage();
  applyInquiryText();
  window.setTimeout(syncCityFromCards, 0);
})();
