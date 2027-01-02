/* MTA Istanbul currency display. USD is the store's base currency. */
(function () {
  'use strict';
  const STORAGE = {
    rates: 'mta-exchange-rates',
    date: 'mta-exchange-date',
    fetched: 'mta-exchange-fetched-at'
  };
  const read = (key, fallback) => {
    try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
  };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };
  let rates = {};
  try { rates = JSON.parse(read(STORAGE.rates, '{}')) || {}; } catch (_) { rates = {}; }
  let rateDate = read(STORAGE.date, '');
  const language = () => document.documentElement.lang || read('tog-language', read('mta-language-v5', 'tr'));
  const isTRY = () => language() === 'tr';
  const format = (value, currency, locale) => new Intl.NumberFormat(locale, {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2
  }).format(value);

  async function loadRates() {
    const fetched = Number(read(STORAGE.fetched, '0'));
    const complete = Number(rates.TRY) > 0 && Number(rates.CAD) > 0 && Number(rates.EUR) > 0;
    if (complete && Date.now() - fetched < 30 * 60 * 1000) return rates;
    try {
      const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,CAD,EUR', { cache: 'no-store' });
      if (!response.ok) throw new Error('Exchange-rate request failed');
      const data = await response.json();
      const next = data && data.rates ? data.rates : {};
      if (Number(next.TRY) > 0 && Number(next.CAD) > 0 && Number(next.EUR) > 0) {
        rates = { TRY: Number(next.TRY), CAD: Number(next.CAD), EUR: Number(next.EUR) };
        rateDate = String(data.date || '');
        write(STORAGE.rates, JSON.stringify(rates));
        write(STORAGE.date, rateDate);
        write(STORAGE.fetched, String(Date.now()));
      }
    } catch (error) {
      console.warn('MTA: exchange-rate refresh failed.', error);
      const age = Date.now() - Number(read(STORAGE.fetched, '0'));
      if (!Number.isFinite(age) || age > 24 * 60 * 60 * 1000) {
        rates = {}; rateDate = '';
        write(STORAGE.rates, '{}'); write(STORAGE.date, ''); write(STORAGE.fetched, '0');
      }
    }
    return rates;
  }

  const ready = loadRates();
  window.MTA_CURRENCY = {
    get rate() { return Number(rates.TRY) || 0; },
    get rates() { return rates; },
    get rateDate() { return rateDate; },
    get isTRY() { return isTRY(); },
    ready,
    format(value, tryMode = isTRY()) {
      return format(Number(value), tryMode ? 'TRY' : 'USD', tryMode ? 'tr-TR' : 'en-US');
    }
  };

  const displayOnly = document.currentScript?.hasAttribute('data-display-only');
  // Preview pages can reuse the same rates without adding a widget or rewriting other text.
  if (document.currentScript?.hasAttribute('data-rates-only')) return;

  function installWidget() {
    if (!document.body) return;
    const existing = document.getElementById('mta-fx-widget');
    if (existing) existing.remove();
    const host = document.createElement('div');
    host.id = 'mta-fx-widget';
    host.innerHTML = '<button type="button" id="mta-fx-toggle" aria-expanded="false">💱 <span data-fx-label>Exchange rates</span></button>' +
      '<section id="mta-fx-panel" hidden aria-label="Daily exchange rates"><div class="mta-fx-head"><strong data-fx-title>Today\'s exchange rates</strong><button type="button" id="mta-fx-close" aria-label="Close">×</button></div>' +
      '<p class="mta-fx-base">1 USD equals</p><div class="mta-fx-values">' +
      '<div><span>TRY · Turkish lira</span><b id="mta-fx-try">—</b></div>' +
      '<div><span>CAD · Canadian dollar</span><b id="mta-fx-cad">—</b></div>' +
      '<div><span>EUR · Euro</span><b id="mta-fx-eur">—</b></div></div>' +
      '<small id="mta-fx-date">Updating rates…</small><small class="mta-fx-source">Reference rates · Frankfurter</small></section>';
    const style = document.createElement('style');
    style.textContent = '#mta-fx-widget{position:relative;display:flex;width:calc(100% - 11%);justify-content:flex-end;z-index:10001;font:inherit;color:#18304a;margin:18px auto}#mta-fx-toggle{border:1px solid #147a43;border-radius:24px;background:#16834a;color:#fff;padding:8px 14px;box-shadow:0 3px 12px #16834a33;font-weight:700;cursor:pointer}#mta-fx-toggle:hover{background:#116b3b}#mta-fx-panel{position:absolute;right:0;top:calc(100% + 8px);width:min(290px,calc(100vw - 32px));padding:15px;background:#f7fff9;border:1px solid #8bc6a1;border-radius:14px;box-shadow:0 8px 28px #182f4626}#mta-fx-panel[hidden]{display:none}.mta-fx-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.mta-fx-head strong{font-size:14px;color:#145b35}.mta-fx-head button{border:0;background:transparent;font-size:22px;cursor:pointer;color:#18304a}.mta-fx-base{margin:10px 0 7px;color:#52715e;font-size:12px}.mta-fx-values{display:grid;gap:8px}.mta-fx-values>div{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #dceee2;padding:7px 0}.mta-fx-values span{font-size:12px;color:#45624f}.mta-fx-values b{font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums;color:#145b35}#mta-fx-date,#mta-fx-panel .mta-fx-source{display:block;margin-top:9px;font-size:10px;color:#688171}#mta-fx-panel .mta-fx-source{margin-top:3px}@media(max-width:520px){#mta-fx-widget{width:calc(100% - 28px);margin:16px auto}#mta-fx-toggle{padding:7px 11px;font-size:12px}}';
    document.head.appendChild(style);
    host.style.cssText += ';position:relative!important;inset:auto!important;display:flex!important;width:auto!important;max-width:none!important;justify-content:flex-end!important;margin:0!important;visibility:visible!important;opacity:1!important;';
    const headerTools = document.querySelector('.header-tools');
    const footer = document.querySelector('.footer');
    const footerDivider = footer && footer.querySelector('.footer-bottom');
    if (headerTools) {
      host.style.cssText += ';width:auto!important;max-width:none!important;margin:0!important;padding:0!important;';
      const cartButton = headerTools.querySelector('.cart-open');
      if (cartButton && cartButton.nextSibling) headerTools.insertBefore(host, cartButton.nextSibling);
      else headerTools.appendChild(host);
    } else if (footer) {
      host.style.cssText += ';width:100%!important;max-width:1180px!important;margin:0 auto 12px!important;padding:0 5.5%!important;box-sizing:border-box!important;';
      if (footerDivider) footer.insertBefore(host, footerDivider);
      else footer.appendChild(host);
    } else {
      document.body.appendChild(host);
    }
    const toggle = host.querySelector('#mta-fx-toggle');
    const panel = host.querySelector('#mta-fx-panel');
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });
    host.querySelector('#mta-fx-close').addEventListener('click', () => {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    });
    const labels = {
      en: ['Exchange rates', "Today's exchange rates", '1 USD equals', 'Updated', 'Rate data temporarily unavailable', 'Reference rates · Frankfurter'],
      tr: ['Döviz kurları', 'Güncel döviz kurları', '1 USD karşılığı', 'Güncelleme', 'Kur verileri şu anda kullanılamıyor', 'Referans kurları · Frankfurter'],
      ar: ['أسعار الصرف', 'أسعار الصرف اليوم', '1 دولار أمريكي يساوي', 'آخر تحديث', 'بيانات سعر الصرف غير متاحة مؤقتًا', 'أسعار مرجعية · Frankfurter'],
      es: ['Tipos de cambio', 'Tipos de cambio de hoy', '1 USD equivale a', 'Actualizado', 'Datos de cambio no disponibles temporalmente', 'Tipos de referencia · Frankfurter']
    };
    function draw() {
      const l = labels[language()] || labels.en;
      host.querySelector('[data-fx-label]').textContent = l[0];
      host.querySelector('[data-fx-title]').textContent = l[1];
      host.querySelector('.mta-fx-base').textContent = l[2];
      host.querySelector('#mta-fx-try').textContent = rates.TRY ? format(rates.TRY, 'TRY', 'tr-TR') : '—';
      host.querySelector('#mta-fx-cad').textContent = rates.CAD ? format(rates.CAD, 'CAD', 'en-CA') : '—';
      host.querySelector('#mta-fx-eur').textContent = rates.EUR ? format(rates.EUR, 'EUR', 'de-DE') : '—';
      host.querySelector('#mta-fx-date').textContent = rateDate ? l[3] + ': ' + rateDate : l[4];
      host.querySelector('.mta-fx-source').textContent = l[5];
    }
    draw();
    ready.then(draw);
    window.addEventListener('storage', draw);
    window.addEventListener('mta:languagechange', draw);
    const selector = document.getElementById('site-language');
    if (selector) selector.addEventListener('change', draw);
  }

  // Convert only price text nodes, always from their saved USD originals.
  const originals = new WeakMap();
  function updatePriceText() {
    if (!document.body) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script,style,noscript,textarea,input,#mta-fx-widget')) continue;
      const prior = originals.get(node);
      if (!prior || node.nodeValue !== prior.output) originals.set(node, {original: node.nodeValue, output: node.nodeValue});
      const record = originals.get(node);
      const original = record.original;
      if (!original.includes('$')) continue;
      const output = isTRY() && Number(rates.TRY) > 0
        ? original.replace(/\$\s*([\d,]+(?:\.\d{1,2})?)/g, (_, raw) =>
            format(Number(raw.replace(/,/g, '')) * Number(rates.TRY), 'TRY', 'tr-TR'))
        : original;
      record.output = output;
      if (node.nodeValue !== output) node.nodeValue = output;
    }
  }
  function convertWhatsAppUrl(raw) {
    if (!isTRY() || !Number(rates.TRY) || !raw || !String(raw).includes('wa.me')) return raw;
    try {
      const url = new URL(raw, location.href);
      const message = url.searchParams.get('text');
      if (message && message.includes('$')) {
        url.searchParams.set('text', message.replace(/\$\s*([\d,]+(?:\.\d{1,2})?)/g, (_, amount) =>
          format(Number(amount.replace(/,/g, '')) * Number(rates.TRY), 'TRY', 'tr-TR')));
        return url.href;
      }
    } catch (_) {}
    return raw;
  }
  const nativeOpen = window.open;
  if (!displayOnly) {
  window.open = function(url, ...args) {
    return nativeOpen.call(window, convertWhatsAppUrl(url), ...args);
  };
  document.addEventListener('click', function(event) {
    const link = event.target && event.target.closest ? event.target.closest('a[href*="wa.me"]') : null;
    if (!link || !isTRY() || !Number(rates.TRY)) return;
    const updated = convertWhatsAppUrl(link.href);
    if (updated !== link.href) {
      event.preventDefault();
      nativeOpen.call(window, updated, '_blank', 'noopener');
    }
  }, true);
  }
  const observer = new MutationObserver(updatePriceText);
  function start() {
    if (!displayOnly) installWidget();
    updatePriceText();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  ready.then(updatePriceText);
  window.addEventListener('mta:languagechange', updatePriceText);
  window.addEventListener('storage', updatePriceText);
})();