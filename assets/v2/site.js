/* 宇智速官網 2.0：8 種網頁動效 + 微互動 + 造訪人次 + 許願池 */
(function () {
  'use strict';
  var API = 'https://mac-mini.taild7e31a.ts.net/focus/api';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return Math.round(n).toLocaleString('zh-TW'); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- Header 捲動狀態 + 回到頂部 ---------- */
  var hdr = $('.hdr'), totop = $('.totop');
  function onScroll() {
    var y = window.scrollY || 0;
    hdr.classList.toggle('is-scrolled', y > 8);
    totop.classList.toggle('is-on', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  totop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---------- 漢堡選單變叉號 ---------- */
  var burger = $('.burger'), mnav = $('#mnav');
  function setMenu(open) { burger.setAttribute('aria-expanded', open ? 'true' : 'false'); mnav.classList.toggle('is-open', open); }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  /* 中優先 7：點選單外面也能關閉 */
  /* 透明遮罩：點外面只關選單，不會誤觸底下的按鈕或連結 */
  var menuScrim = document.createElement('div');
  menuScrim.className = 'mnav-scrim'; menuScrim.setAttribute('aria-hidden', 'true');
  document.body.appendChild(menuScrim);
  var setMenuBase = setMenu;
  setMenu = function (open) { setMenuBase(open); menuScrim.classList.toggle('is-on', !!open); };
  menuScrim.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('click', function (e) {
    if (burger.getAttribute('aria-expanded') !== 'true') return;
    if (mnav.contains(e.target) || burger.contains(e.target)) return;
    setMenu(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
  $$('a,button', mnav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------- 導覽目前位置 ---------- */
  if ('IntersectionObserver' in window) {
    var links = $$('.nav a');
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('is-on', l.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['lab', 'works', 'services', 'contact'].forEach(function (id) { var el = document.getElementById(id); if (el) io2.observe(el); });
  }

  /* ---------- 按鈕回彈 + 跟手波紋 ---------- */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn, .vote');
    if (!b || RM) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    var s = document.createElement('span');
    s.className = 'ripple';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px';
    s.style.top = (e.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 700);
  }, { passive: true });

  /* ---------- 亂碼解碼 Text Scramble（< 0.8 秒） ---------- */
  var GLYPH = '!<>-_\\/[]{}=+*^?#ABCDEFXYZ0123456789';
  function scramble(el, dur) {
    var final = el.textContent; if (RM || !final) return;
    var t0 = performance.now(); dur = dur || 700;
    el.setAttribute('aria-label', final);
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), out = '';
      for (var i = 0; i < final.length; i++) {
        var c = final[i];
        if (c === ' ' || p * final.length * 1.15 > i) out += c;
        else out += GLYPH[(Math.random() * GLYPH.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    })(t0);
  }
  $$('[data-scramble]').forEach(function (el) { scramble(el, 750); });
  $$('[data-scramble-num]').forEach(function (el) { setTimeout(function () { scramble(el, 600); }, 250); });

  /* ---------- 打字機輪播 ---------- */
  var tw = $('[data-typer]');
  if (tw) {
    var lines = []; try { lines = JSON.parse(tw.getAttribute('data-typer')); } catch (e) {}
    if (!RM && lines.length) {
      var li = 0, ci = lines[0].length, del = true;
      setTimeout(function tick() {
        var s = lines[li];
        if (del) { ci--; if (ci <= 0) { del = false; li = (li + 1) % lines.length; } }
        else { ci++; }
        tw.textContent = lines[li].slice(0, Math.max(0, ci));
        var wait = del ? 28 : 75;
        if (!del && ci >= lines[li].length) { del = true; wait = 2200; }
        if (del && ci <= 0) wait = 300;
        setTimeout(tick, wait);
      }, 2400);
    }
  }

  /* ---------- 錯峰入場 Stagger Reveal ---------- */
  var rev = $$('[data-reveal]');
  if (RM || !('IntersectionObserver' in window)) rev.forEach(function (el) { el.classList.add('is-in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      var batch = es.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left); });
      batch.forEach(function (e, i) { e.target.style.setProperty('--i', Math.min(i, 6)); e.target.classList.add('is-in'); io.unobserve(e.target); });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 游標聚光 Spotlight ---------- */
  if (FINE) {
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.spot'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- 三維傾斜 3D Tilt ---------- */
  if (FINE && !RM) {
    $$('.tilt').forEach(function (card) {
      var raf = 0;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          card.classList.add('is-tilting');
          card.style.transform = 'rotateX(' + ((0.5 - y) * 9).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 11).toFixed(2) + 'deg) translateZ(0) scale(1.015)';
          card.style.setProperty('--gx', (x * 100) + '%'); card.style.setProperty('--gy', (y * 100) + '%');
        });
      });
      card.addEventListener('pointerleave', function () {
        cancelAnimationFrame(raf); card.classList.remove('is-tilting'); card.style.transform = '';
      });
    });
  }

  /* ---------- 按壓傾斜卡片（免費小工具實驗室） ---------- */
  $$('.lab-card.press-tilt').forEach(function (card) {
    var stage = card.querySelector('.press-tilt-stage') || card;
    var pressed = false, pid = null, raf = 0, MAX = 7;
    function apply(e) {
      var r = card.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (nx < -1) nx = -1; if (nx > 1) nx = 1;
      if (ny < -1) ny = -1; if (ny > 1) ny = 1;
      stage.style.setProperty('--spot-x', (((nx + 1) / 2) * 100).toFixed(2) + '%');
      stage.style.setProperty('--spot-y', (((ny + 1) / 2) * 100).toFixed(2) + '%');
      stage.style.setProperty('--spot-opacity', '1');
      if (RM) { stage.style.transform = ''; return; }
      stage.style.transform = 'perspective(800px) rotateX(' + (-ny * MAX).toFixed(2) + 'deg) rotateY(' + (nx * MAX).toFixed(2) + 'deg) scale(0.975)';
    }
    function down(e) {
      if (e.button != null && e.button !== 0) return;
      pressed = true; pid = e.pointerId;
      card.classList.add('is-pressed');
      if (e.pointerType !== 'touch' && card.setPointerCapture) {
        try { card.setPointerCapture(e.pointerId); } catch (err) {}
      }
      apply(e);
    }
    function move(e) {
      if (!pressed || e.pointerId !== pid) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () { apply(e); });
    }
    function up(e) {
      if (!pressed) return;
      if (e && pid != null && e.pointerId !== pid && e.type !== 'pointerleave' && e.type !== 'pointercancel') return;
      pressed = false; pid = null;
      cancelAnimationFrame(raf);
      card.classList.remove('is-pressed');
      stage.style.transform = '';
      stage.style.setProperty('--spot-opacity', '0');
    }
    card.addEventListener('pointerdown', down);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
    card.addEventListener('pointerleave', up);
  });

  /* ---------- 數字緩動滾動（先快後慢） ---------- */
  function countTo(el, to, dur) {
    var from = parseInt((el.textContent || '0').replace(/\D/g, ''), 10) || 0;
    if (RM || from === to) { el.textContent = fmt(to); return; }
    var t0 = performance.now(); dur = dur || 1600;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 累積造訪人次 ---------- */
  function showVisits(d) {
    if (!d || typeof d.total !== 'number' || d.total <= 0) return;
    $$('[data-visit-wrap]').forEach(function (w) { w.hidden = false; w.classList.add('is-ready'); });
    $$('[data-visit-total]').forEach(function (el) { countTo(el, d.total); });
    var td = $('[data-visit-today]'); if (td && d.today > 0) td.textContent = '今日 +' + fmt(d.today);
  }
  (function visits() {
    var last = parseInt(store('yzsu_visit_ts') || '0', 10), now = Date.now();
    var req = (now - last > 10 * 60 * 1000)
      ? fetch(API + '/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ site: 'yzsu' }) })
      : fetch(API + '/visit?site=yzsu');
    req.then(function (r) { if (!r.ok) throw 0; if (now - last > 600000) store('yzsu_visit_ts', String(now)); return r.json(); })
      .then(showVisits).catch(function () { /* 讀不到就安靜隱藏 */ });
  })();

  /* ---------- 小粒子 ---------- */
  function burst(x, y, n) {
    if (RM) return;
    var colors = ['#B8F135', '#8B5CF6', '#FB923C', '#22C55E', '#F472B6'];
    for (var i = 0; i < (n || 18); i++) {
      var p = document.createElement('span'); p.className = 'particle';
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = colors[i % colors.length];
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2, v = 50 + Math.random() * 90;
      p.animate([
        { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(a) * v + 'px), calc(-50% + ' + (Math.sin(a) * v + 40) + 'px)) scale(.4) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }
      ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

  /* ---------- 許願池排行榜 ---------- */
  var list = $('[data-wishes]'), status = $('[data-board-status]');
  var voted = {}; try { voted = JSON.parse(store('yzsu_voted') || '{}') || {}; } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function renderWishes(rows) {
    if (!rows.length) { list.innerHTML = '<li class="board-empty">還沒有人許願，來當第一個吧！</li>'; return; }
    list.innerHTML = rows.slice(0, 6).map(function (w, i) {
      var on = voted[w.id] ? ' is-voted' : '';
      return '<li class="wish"><span class="rk">' + (i + 1) + '</span><div><strong>' + esc(w.title) + '</strong><small>' + esc(w.content || '') + '</small></div>' +
        '<button class="vote' + on + '" type="button" data-vote="' + Number(w.id) + '" aria-label="幫「' + esc(w.title) + '」按讚，目前 ' + Number(w.votes) + ' 票"><span class="thumb">👍</span><span data-n>' + Number(w.votes) + '</span></button></li>';
    }).join('');
  }
  function loadWishes() {
    if (!list) return;
    if (!window.YZSU_SHARED_WISH) { list.innerHTML = '<li class="board-empty">許願池載入中…</li>'; return; }
    window.YZSU_SHARED_WISH.loadPublicWishes().then(function (rows) {
      if (!rows.length) {
        list.innerHTML = '<li class="board-empty">目前還沒有公開的許願，歡迎點下方「我要許願」當第一個！</li>';
        if (status) status.textContent = '宇智速共用許願池';
        return;
      }
      list.innerHTML = rows.slice(0, 6).map(function (w, i) {
        var tag = w.site ? ('[' + w.site + ']') : '許願';
        var replyHtml = w.reply ? ('<small style="color:var(--mint,#34d399)">宇智速回覆：' + esc(w.reply) + '</small>') : '';
        return '<li class="wish"><span class="rk">' + (i + 1) + '</span><div><strong class="wish-text">' + esc(w.wish) + '</strong><small>' + esc(tag) + '</small>' + replyHtml + '</div></li>';
      }).join('');
      if (status) status.textContent = '共用許願池・公開 ' + rows.length + ' 則';
      setupWishClamp();
    }).catch(function () {
      list.innerHTML = '<li class="board-empty">目前暫時連不上許願池，直接點下方按鈕許願或加官方 LINE 也可以喔！</li>';
      if (status) status.textContent = '';
    });
  }
  if (list) loadWishes();
  /* 中優先 6：長文許願預設收合 4 行，可展開／收合 */
  function setupWishClamp() {
    if (!list) return;
    $$('.wish-text', list).forEach(function (t) {
      t.classList.remove('is-clamped');
      var old = t.parentNode.querySelector('.wish-more'); if (old) old.remove();
      var lh = parseFloat(getComputedStyle(t).lineHeight) || 20;
      if (t.scrollHeight <= lh * 4 + 4) return;
      t.classList.add('is-clamped');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'wish-more'; b.textContent = '展開全文';
      b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function () {
        var open = t.classList.toggle('is-clamped') === false;
        b.textContent = open ? '收合' : '展開全文';
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      t.insertAdjacentElement('afterend', b);
    });
  }
  var clampTimer = 0;
  window.addEventListener('resize', function () { clearTimeout(clampTimer); clampTimer = setTimeout(setupWishClamp, 200); });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vote]'); if (!b) return;
    var id = b.getAttribute('data-vote'), n = $('[data-n]', b);
    if (voted[id]) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 450); return; }
    var r = b.getBoundingClientRect();
    b.classList.add('is-voted', 'pop'); buzz([10, 50, 14]); burst(r.left + r.width / 2, r.top + r.height / 2, 12);
    setTimeout(function () { b.classList.remove('pop'); }, 450);
    n.textContent = String((parseInt(n.textContent, 10) || 0) + 1);
    voted[id] = 1; store('yzsu_voted', JSON.stringify(voted));
    fetch(API + '/wishes/' + id + '/vote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && typeof d.votes === 'number') n.textContent = String(d.votes); })
      .catch(function () {});
  });

  /* ---------- 分段式底部抽屜（半屏 → 上拉全開） ---------- */
  var sheet = $('[data-sheet]'), scrim = $('[data-scrim]'), seg = $('.seg', sheet), lastFocus = null;
  function setTab(t) {
    seg.setAttribute('data-tab', t);
    $$('[data-tab-btn]', seg).forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab-btn') === t ? 'true' : 'false'); });
    $$('[data-tab-panel]', sheet).forEach(function (p) { p.hidden = p.getAttribute('data-tab-panel') !== t; });
  }
  var PHONE = window.matchMedia ? window.matchMedia('(max-width: 800px)') : { matches: false };
  function openSheet(tab) {
    lastFocus = document.activeElement;
    setTab(tab || 'wish');
    /* 高優先 2：手機直接全開，桌機維持先半開 */
    if (PHONE.matches) { sheet.classList.remove('is-half'); sheet.classList.add('is-full'); }
    else { sheet.classList.remove('is-full'); sheet.classList.add('is-half'); }
    sheet.setAttribute('aria-hidden', 'false');
    scrim.classList.add('is-on'); document.body.style.overflow = 'hidden';
    setTimeout(function () { var f = $('.x', sheet); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeSheet() {
    sheet.classList.remove('is-half', 'is-full'); sheet.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-on'); document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $$('[data-open-sheet]').forEach(function (b) { b.addEventListener('click', function (e) {
    if (b.tagName === 'A') e.preventDefault(); /* 中優先 8：入口卡直接開許願視窗，不跳錨點 */
    openSheet(b.getAttribute('data-open-sheet'));
  }); });
  $$('[data-tab-btn]', sheet).forEach(function (b) { b.addEventListener('click', function () { setTab(b.getAttribute('data-tab-btn')); }); });
  $('[data-close-sheet]').addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.getAttribute('aria-hidden') === 'false') closeSheet(); });
  sheet.addEventListener('focusin', function (e) { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (sheet.classList.contains('is-half')) { sheet.classList.remove('is-half'); sheet.classList.add('is-full'); } });
  $('[data-grab]').addEventListener('click', function () { if (PHONE.matches) return; var full = sheet.classList.contains('is-full'); sheet.classList.toggle('is-full', !full); sheet.classList.toggle('is-half', full); });
  (function drag() {
    var g = $('[data-grab]'), h = $('.sheet-h', sheet), y0 = 0, base = 0, dy = 0, on = false;
    function start(e) { on = true; y0 = e.clientY; dy = 0; base = sheet.classList.contains('is-full') ? 0 : sheet.offsetHeight * 0.42; sheet.classList.add('is-drag'); }
    function move(e) { if (!on) return; dy = e.clientY - y0; sheet.style.transform = 'translateY(' + Math.max(0, base + dy) + 'px)'; }
    function end() {
      if (!on) return; on = false; sheet.classList.remove('is-drag'); sheet.style.transform = '';
      var pos = base + dy, H = sheet.offsetHeight;
      if (pos > H * 0.62) closeSheet();
      else if (pos < H * 0.22 || PHONE.matches) { sheet.classList.remove('is-half'); sheet.classList.add('is-full'); }
      else { sheet.classList.remove('is-full'); sheet.classList.add('is-half'); }
    }
    [g, h].forEach(function (el) { el.addEventListener('pointerdown', function (e) { if (e.target.closest('button') && el === h) return; start(e); el.setPointerCapture && el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  })();

  /* ---------- 送出許願（打勾一筆畫出 + 小粒子） ---------- */
  var form = $('[data-wish-form]'), msg = $('[data-form-msg]'), done = $('[data-done]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form), title = String(fd.get('title') || '').trim(), content = String(fd.get('content') || '').trim();
    if (!title && !content) { msg.textContent = '先寫一下你想要什麼 App 喔！'; buzz(60); $('#w-title').focus(); return; }
    var btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = '送出中…'; msg.textContent = '';
    if (String(fd.get('website') || '').trim()) { btn.disabled = false; btn.textContent = '送出許願 ✨'; return; }
    var nick = String(fd.get('nickname') || '').trim();
    var wishParts = [];
    if (title) wishParts.push(title);
    if (content) wishParts.push(content);
    if (nick) wishParts.push('（' + nick + '）');
    var wishText = wishParts.join('\n').slice(0, 1000);
    window.YZSU_SHARED_WISH.submitWish({
      site: '宇智速官網',
      siteUrl: window.location.href,
      wish: wishText,
      contact: String(fd.get('contact') || '').trim(),
      category: 'wish'
    })
      .then(function () {
        form.style.display = 'none'; done.classList.add('is-on'); buzz([10, 60, 16]);
        var r = $('svg', done).getBoundingClientRect(); setTimeout(function () { burst(r.left + r.width / 2, r.top + r.height / 2, 22); }, 650);
        form.reset();
      })
      .catch(function (err) { msg.textContent = (err && err.message) ? err.message + '，請稍後再試一次。' : '送出失敗，請稍後再試一次。'; buzz(80); })
      .then(function () { btn.disabled = false; btn.textContent = '送出許願 ✨'; });
  });
  $('[data-again]').addEventListener('click', function () { done.classList.remove('is-on'); form.style.display = ''; $('#w-title').focus(); });

  /* ---------- 🤝 洽談合作分頁：合作洽談留言（category: collab） ---------- */
  (function () {
    var cf = $('[data-collab-form]', sheet); if (!cf) return;
    var cmsg = $('[data-collab-msg]', cf), cdone = $('[data-collab-done]', sheet);
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(cf), text = String(fd.get('message') || '').trim();
      if (!text) { cmsg.textContent = '先寫一下想洽談的合作內容喔！'; buzz(60); $('#c-msg', cf).focus(); return; }
      var btn = $('button[type="submit"]', cf); btn.disabled = true; btn.textContent = '送出中…'; cmsg.textContent = '';
      if (String(fd.get('website') || '').trim()) { btn.disabled = false; btn.textContent = '送出合作留言 🤝'; return; }
      window.YZSU_SHARED_WISH.submitWish({ site: '宇智速官網', siteUrl: window.location.href, wish: text.slice(0, 1000), contact: String(fd.get('contact') || '').trim(), category: 'collab' })
        .then(function () {
          cf.style.display = 'none'; cdone.classList.add('is-on'); buzz([10, 60, 16]);
          var r = $('svg', cdone).getBoundingClientRect(); setTimeout(function () { burst(r.left + r.width / 2, r.top + r.height / 2, 22); }, 650);
          cf.reset();
        })
        .catch(function (err) { cmsg.textContent = (err && err.message) ? err.message + '，請稍後再試一次。' : '送出失敗，請稍後再試一次。'; buzz(80); })
        .then(function () { btn.disabled = false; btn.textContent = '送出合作留言 🤝'; });
    });
    $('[data-collab-again]', sheet).addEventListener('click', function () { cdone.classList.remove('is-on'); cf.style.display = ''; $('#c-msg', cf).focus(); });
  })();
  /* ---------- 視差 Parallax（無 scroll-timeline 時才用 JS） ---------- */
  var HAS_SCROLL_TL = false;
  try { HAS_SCROLL_TL = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()')); } catch (e) {}
  if (HAS_SCROLL_TL) document.documentElement.classList.add('has-scroll-timeline');
  if (!RM && !HAS_SCROLL_TL) {
    var layers = $$('[data-parallax]');
    var pTick = false;
    var isNarrow = window.matchMedia && window.matchMedia('(max-width:680px)').matches;
    function applyPara() {
      pTick = false;
      var y = window.scrollY || 0, cap = isNarrow ? 48 : 96;
      layers.forEach(function (el) {
        var f = parseFloat(el.getAttribute('data-parallax')) || 0.2;
        if (isNarrow) f *= 0.6;
        var dy = y * f;
        if (dy > cap) dy = cap;
        if (dy < 0) dy = 0;
        el.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; requestAnimationFrame(applyPara); }
    }, { passive: true });
    applyPara();
  }

  /* ---------- 滾動敘事 Scroll Storytelling ---------- */
  (function initStory() {
    var root = $('[data-story]');
    if (!root) return;
    var canSticky = false;
    try {
      var test = document.createElement('div');
      test.style.position = 'sticky';
      canSticky = test.style.position === 'sticky';
    } catch (e) {}
    if (RM || !canSticky) return;
    root.removeAttribute('hidden');
    document.documentElement.classList.add('story-on');
    var pin = $('.story-pin', root);
    var sticky = $('.story-sticky', root);
    var slides = $$('.story-step', root);
    var figs = $$('.story-fig', root);
    var dots = $$('.story-dots button', root);
    var n = slides.length;
    pin.style.setProperty('--n', n);
    var current = -1;
    function setStep(i) {
      if (i < 0) i = 0;
      if (i > n - 1) i = n - 1;
      if (i === current) return;
      current = i;
      slides.forEach(function (el, k) {
        var on = k === i;
        el.classList.toggle('is-on', on);
        el.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      figs.forEach(function (el, k) {
        var on = k === i;
        el.classList.toggle('is-on', on);
        el.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (el, k) {
        var on = k === i;
        el.classList.toggle('is-on', on);
        if (on) el.setAttribute('aria-current', 'step');
        else el.removeAttribute('aria-current');
      });
    }
    function update() {
      var top = pin.getBoundingClientRect().top;
      var range = pin.offsetHeight - sticky.offsetHeight;
      if (range <= 0) { setStep(0); return; }
      var p = (-top) / range;
      if (p < 0) p = 0;
      if (p > 1) p = 1;
      setStep(Math.min(n - 1, Math.floor(p * n + 1e-4)));
    }
    var sTick = false;
    window.addEventListener('scroll', function () {
      if (!sTick) { sTick = true; requestAnimationFrame(function () { sTick = false; update(); }); }
    }, { passive: true });
    window.addEventListener('resize', update);
    dots.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        var y = pin.getBoundingClientRect().top + (window.scrollY || 0);
        var range = pin.offsetHeight - sticky.offsetHeight;
        window.scrollTo({ top: y + range * ((i + 0.35) / n), behavior: 'smooth' });
      });
    });
    update();
  })();
})();
