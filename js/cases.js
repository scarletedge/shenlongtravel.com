/* 實走案例總覽。
   資料只來自 data/cases.json。新增河內、峴港、富國島或商務考察時，
   在該陣列加一筆即可，不必改這支程式。
   city：hcmc | hanoi | danang | phuquoc
   type：custom（定制旅遊）| business（商務考察）
   雙語欄位使用 { "zh-Hant": "...", "zh-Hans": "..." }。
   href 寫各語系資料夾內的檔名（兩邊同名）。
   cover／watermark 寫從網站根目錄起的相對路徑。 */
(function () {
  var app = document.getElementById('cases-app');
  if (!app) return;

  var lang = app.getAttribute('data-lang') === 'zh-Hans' ? 'zh-Hans' : 'zh-Hant';
  var prefix = app.getAttribute('data-prefix') || '';
  var grid = document.getElementById('cases-grid');
  var empty = document.getElementById('cases-empty');
  var count = document.getElementById('cases-count');
  var city = 'all';
  var type = 'all';
  var cases = [];

  function pick(field) {
    if (field == null) return '';
    if (typeof field === 'string') return field;
    return field[lang] || field['zh-Hant'] || '';
  }

  function titleHtml(title) {
    var text = String(title);
    var bar = text.indexOf('｜');
    if (bar > 0 && bar < text.length - 1) {
      return esc(text.slice(0, bar + 1)) + '<br>' + esc(text.slice(bar + 1));
    }
    return esc(text);
  }

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function safePath(value) {
    if (typeof value !== 'string' || !value) return '';
    if (value.indexOf('..') !== -1 || /[^A-Za-z0-9_./-]/.test(value)) return '';
    return prefix + value;
  }

  function setCount(matched) {
    if (!count) return;
    if (!cases.length && matched === 0) return;
    var template = matched
      ? (app.getAttribute('data-count') || '')
      : (app.getAttribute('data-count-zero') || '');
    count.textContent = template.replace('{n}', String(matched));
  }

  function renderCard(item) {
    var href = pick(item.href);
    var title = pick(item.title);
    var cover = safePath(item.cover);
    var mark = safePath(item.watermark);
    if (!href || !title || !cover) return '';
    var tags = Array.isArray(pick(item.tags)) ? pick(item.tags) : (item.tags && item.tags[lang]) || [];
    if (!Array.isArray(tags)) tags = [];
    var tagHtml = tags.map(function (tag) {
      return '<li>' + esc(tag) + '</li>';
    }).join('');
    var width = Number(item.coverWidth) || 900;
    var height = Number(item.coverHeight) || 474;
    var more = app.getAttribute('data-more') || '';
    return (
      '<article class="case-card">' +
        '<a class="case-card-link" href="' + esc(href) + '">' +
          '<figure class="case-card-cover">' +
            '<img class="case-card-photo" src="' + esc(cover) + '" width="' + width + '" height="' + height + '" alt="' + esc(pick(item.coverAlt)) + '">' +
            (mark ? '<img class="case-card-watermark" src="' + esc(mark) + '" alt="" aria-hidden="true">' : '') +
          '</figure>' +
          '<div class="case-card-body">' +
            '<p class="case-card-kicker">' +
              '<span>' + esc(pick(item.typeLabel)) + '</span>' +
              '<span>' + esc(pick(item.cityLabel)) + '</span>' +
              '<span>' + esc(pick(item.yearMonthLabel)) + '</span>' +
            '</p>' +
            '<h2>' + titleHtml(title) + '</h2>' +
            '<p class="case-card-facts">' +
              (item.daysCode ? '<i>' + esc(item.daysCode) + '</i>' : '') +
              '<span>' + esc(pick(item.daysLabel)) + '</span>' +
              '<span>' + esc(pick(item.vehicle)) + '</span>' +
            '</p>' +
            (pick(item.vehicleNote) ? '<p class="case-card-vehicle-note">' + esc(pick(item.vehicleNote)) + '</p>' : '') +
            '<p class="case-card-summary">' + esc(pick(item.summary)) + '</p>' +
            (tagHtml ? '<ul class="case-card-tags">' + tagHtml + '</ul>' : '') +
            '<span class="case-card-go">' + esc(more) + '</span>' +
          '</div>' +
        '</a>' +
      '</article>'
    );
  }

  function render() {
    var list = cases.filter(function (item) {
      return (city === 'all' || item.city === city) && (type === 'all' || item.type === type);
    });
    if (grid) grid.innerHTML = list.map(renderCard).join('');
    if (empty) empty.hidden = list.length > 0;
    setCount(list.length);
  }

  function select(group, value, button) {
    if (group === 'city') city = value;
    if (group === 'type') type = value;
    var peers = app.querySelectorAll('.cases-pill[data-group="' + group + '"]');
    Array.prototype.forEach.call(peers, function (peer) {
      var on = peer === button;
      peer.classList.toggle('is-active', on);
      peer.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    render();
  }

  app.addEventListener('click', function (event) {
    var button = event.target.closest('.cases-pill');
    if (!button || !app.contains(button)) return;
    select(button.getAttribute('data-group'), button.getAttribute('data-value'), button);
  });

  var activeCity = app.querySelector('.cases-pill.is-active[data-group="city"]');
  var activeType = app.querySelector('.cases-pill.is-active[data-group="type"]');
  if (activeCity) city = activeCity.getAttribute('data-value') || 'all';
  if (activeType) type = activeType.getAttribute('data-value') || 'all';

  fetch(prefix + 'data/cases.json', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('cases');
      return response.json();
    })
    .then(function (data) {
      cases = Array.isArray(data) ? data.filter(function (item) {
        return item && typeof item.city === 'string' && typeof item.type === 'string';
      }) : [];
      render();
    })
    .catch(function () {
      cases = [];
      if (grid) grid.innerHTML = '';
      if (empty) empty.hidden = false;
      if (count) count.textContent = app.getAttribute('data-load-error') || '';
    });
})();
