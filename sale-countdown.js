/* Shared sale banner countdown. New deadlines are stored as absolute UTC timestamps. */
(function (global) {
  'use strict';
  const DAY = 86400000;
  const ISTANBUL_OFFSET = 3 * 60 * 60 * 1000;
  const localFormat = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/;
  const labels = {
    tr: ['Kalan süre', 'GÜN', 'SAAT', 'DAKİKA', 'SANİYE'],
    en: ['Time remaining', 'DAYS', 'HOURS', 'MINUTES', 'SECONDS'],
    ar: ['الوقت المتبقي', 'يوم', 'ساعة', 'دقيقة', 'ثانية']
  };
  function parse(value) {
    if (!value || typeof value !== 'string') return null;
    // Existing unzoned administrator inputs are Istanbul wall-clock times.
    const ms = Date.parse(localFormat.test(value) ? value + '+03:00' : value);
    return Number.isFinite(ms) ? ms : null;
  }
  function toInput(ms) {
    return Number.isFinite(ms) ? new Date(ms + ISTANBUL_OFFSET).toISOString().slice(0, 19) : '';
  }
  function toISO(input) {
    const ms = parse(input);
    return ms === null ? '' : new Date(ms).toISOString();
  }
  function parts(end, now = Date.now()) {
    if (!Number.isFinite(end) || end <= now) return null;
    const seconds = Math.ceil((end - now) / 1000);
    return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  }
  function visible(data, now = Date.now()) {
    const start = parse(data.start), end = parse(data.end);
    return data.enabled !== false && (start === null || now >= start) && (end === null || now < end);
  }
  function render(el, end, language, enabled = true, now = Date.now()) {
    if (!el) return;
    const remaining = enabled ? parts(end, now) : null;
    el.hidden = !remaining;
    if (!remaining) return;
    const localized = labels[language] || labels.tr;
    el.setAttribute('aria-label', localized[0]);
    el.querySelectorAll('[data-sale-unit]').forEach((unit, i) => {
      const value = String(remaining[i]).padStart(2, '0');
      const number = unit.querySelector('strong');
      const label = unit.querySelector('small');
      if (number.textContent !== value) number.textContent = value;
      if (label.textContent !== localized[i+1]) label.textContent = localized[i+1];
    });
  }
  global.TogSaleCountdown = { DAY, parse, toInput, toISO, parts, visible, render };
})(window);
