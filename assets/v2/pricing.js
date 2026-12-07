/* 價目數字緩動滾動：進入視野才開始，減弱動態時直接顯示最終數字 */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return Math.round(n).toLocaleString('zh-TW'); };
  function countTo(el, to, dur) {
    if (RM) { el.textContent = fmt(to); return; }
    var t0 = performance.now();
    dur = dur || 1100;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if (!els.length) return;
  if (RM || !('IntersectionObserver' in window)) {
    els.forEach(function (el) {
      el.textContent = fmt(parseInt(el.getAttribute('data-count'), 10) || 0);
    });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      countTo(el, parseInt(el.getAttribute('data-count'), 10) || 0, 1100);
      io.unobserve(el);
    });
  }, { threshold: 0.35 });
  els.forEach(function (el) { io.observe(el); });
})();
