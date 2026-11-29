/* 20261129 動效展示：側欄選單小樂園（預覽） */
(function () {
  var app = document.getElementById("mp-app");
  if (!app) return;
  var side = document.getElementById("mp-side");
  var nav = document.getElementById("mp-nav");
  var list = document.getElementById("mp-list");
  var ind = nav.querySelector(".mp-ind");
  var collapseBtn = document.getElementById("mp-collapse");
  var rs = document.getElementById("mp-rs");
  var status = document.getElementById("mp-status");
  var resetBtn = document.getElementById("mp-reset");
  var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduced() { return reduceMq.matches; }

  var DEFAULT_W = 228;
  var MIN_W = 196;
  var MAX_W = 300;
  var width = DEFAULT_W;
  var current = "order";
  var defaultOrder = null;
  var defaultHTML = "";

  function moveIndicator(el, instant) {
    if (!ind) return;
    if (!el) { ind.style.opacity = "0"; return; }
    var rr = nav.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var x = r.left - rr.left + nav.scrollLeft;
    var y = r.top - rr.top + nav.scrollTop;
    var apply = function () {
      ind.style.width = r.width + "px";
      ind.style.height = r.height + "px";
      ind.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
      ind.style.opacity = "1";
    };
    if (instant || reduced()) {
      var prev = ind.style.transition;
      ind.style.transition = "none";
      apply();
      void ind.offsetWidth;
      ind.style.transition = prev;
    } else apply();
  }

  function itemByKey(key) {
    return list.querySelector('.mp-item[data-k="' + key + '"]');
  }
  function setCurrent(key, instant) {
    current = key;
    list.querySelectorAll(".mp-item.is-on").forEach(function (a) { a.classList.remove("is-on"); });
    var el = itemByKey(key);
    if (el) {
      el.classList.add("is-on");
      var group = el.closest(".mp-grp");
      if (group && !app.classList.contains("is-collapsed")) setOpen(group, true);
    }
    if (status) {
      var label = el ? (el.getAttribute("data-label") || el.textContent.trim()) : key;
      status.textContent = "目前：" + label;
    }
    window.setTimeout(function () { moveIndicator(el, instant); }, instant ? 0 : (reduced() ? 0 : 20));
  }

  function setOpen(group, open) {
    group.classList.toggle("is-open", open);
    var btn = group.querySelector(".mp-gh");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) group.classList.remove("is-fly");
  }
  function closeFly() {
    list.querySelectorAll(".mp-grp.is-fly").forEach(function (g) { g.classList.remove("is-fly"); });
  }
  function isCollapsed() { return app.classList.contains("is-collapsed"); }

  function positionFly(group) {
    var gh = group.querySelector(".mp-gh");
    if (!gh) return;
    var sideR = side.getBoundingClientRect();
    var r = gh.getBoundingClientRect();
    group.style.setProperty("--fy", (r.top - sideR.top) + "px");
  }

  collapseBtn.addEventListener("click", function () {
    closeFly();
    app.classList.toggle("is-collapsed");
    var on = isCollapsed();
    collapseBtn.setAttribute("aria-expanded", on ? "false" : "true");
    collapseBtn.setAttribute("aria-label", on ? "展開側欄" : "收合側欄");
    if (!on) list.querySelectorAll(".mp-grp.is-open").forEach(function (g) { /* keep */ });
    window.setTimeout(function () { setCurrent(current, reduced()); }, reduced() ? 0 : 420);
  });

  list.addEventListener("click", function (e) {
    var gh = e.target.closest(".mp-gh");
    var item = e.target.closest(".mp-item");
    if (gh) {
      var group = gh.closest(".mp-grp");
      if (isCollapsed()) {
        var open = !group.classList.contains("is-fly");
        closeFly();
        if (open) {
          positionFly(group);
          group.classList.add("is-fly");
        }
      } else {
        setOpen(group, !group.classList.contains("is-open"));
        window.setTimeout(function () { moveIndicator(itemByKey(current), reduced()); }, reduced() ? 0 : 450);
      }
      return;
    }
    if (item) {
      if (app.dataset.skipClick) return;
      setCurrent(item.getAttribute("data-k"), false);
      if (isCollapsed()) closeFly();
    }
  });

  document.addEventListener("click", function (e) {
    if (!app.contains(e.target)) closeFly();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeFly();
  });

  /* 拖寬 */
  var resizing = false, startX = 0, startW = 0;
  function applyWidth(w) {
    width = Math.min(MAX_W, Math.max(MIN_W, Math.round(w)));
    app.style.setProperty("--mp-w", width + "px");
  }
  rs.addEventListener("pointerdown", function (e) {
    if (isCollapsed()) return;
    resizing = true;
    startX = e.clientX;
    startW = width;
    app.classList.add("is-resizing");
    try { rs.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  rs.addEventListener("pointermove", function (e) {
    if (!resizing) return;
    applyWidth(startW + (e.clientX - startX));
  });
  function endResize() {
    if (!resizing) return;
    resizing = false;
    app.classList.remove("is-resizing");
    setCurrent(current, true);
  }
  rs.addEventListener("pointerup", endResize);
  rs.addEventListener("pointercancel", endResize);
  rs.addEventListener("dblclick", function () {
    applyWidth(DEFAULT_W);
    setCurrent(current, true);
  });

  /* 拖曳排序（只排最外層） */
  var drag = null;
  function topNodes() {
    return Array.prototype.slice.call(list.children).filter(function (n) {
      return n.classList && (n.classList.contains("mp-item") || n.classList.contains("mp-grp"));
    });
  }
  function bindDrag(el) {
    el.addEventListener("pointerdown", function (e) {
      if (e.button && e.button !== 0) return;
      if (isCollapsed()) return;
      if (e.target.closest(".mp-sw")) return;
      var start = { x: e.clientX, y: e.clientY, moved: false };
      var node = el.classList.contains("mp-grp") ? el : (el.classList.contains("mp-item") && el.parentElement === list ? el : null);
      if (!node) return;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
      var onMove = function (ev) {
        var dx = ev.clientX - start.x, dy = ev.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 6) return;
        if (!start.moved) {
          start.moved = true;
          drag = node;
          app.classList.add("is-dragging");
          node.classList.add("is-drag");
        }
        ev.preventDefault();
        var y = ev.clientY;
        var nodes = topNodes().filter(function (n) { return n !== node; });
        var placed = false;
        for (var i = 0; i < nodes.length; i++) {
          var r = nodes[i].getBoundingClientRect();
          if (y < r.top + r.height / 2) {
            if (nodes[i] !== node.nextElementSibling) list.insertBefore(node, nodes[i]);
            placed = true;
            break;
          }
        }
        if (!placed && nodes.length && list.lastElementChild !== node) list.appendChild(node);
      };
      var onUp = function (ev) {
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onUp, true);
        window.removeEventListener("pointercancel", onUp, true);
        try { el.releasePointerCapture(ev.pointerId); } catch (err) {}
        if (start.moved) {
          ev.preventDefault();
          ev.stopPropagation();
          node.classList.remove("is-drag");
          app.classList.remove("is-dragging");
          drag = null;
          app.dataset.skipClick = "1";
          window.setTimeout(function () { delete app.dataset.skipClick; }, 80);
          setCurrent(current, true);
        }
      };
      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
    });
  }
  topNodes().forEach(bindDrag);

  function snapshot() {
    return topNodes().map(function (n) { return n.getAttribute("data-k"); }).join(",");
  }
  defaultOrder = snapshot();
  defaultHTML = list.innerHTML;

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      closeFly();
      app.classList.remove("is-collapsed", "is-resizing", "is-dragging");
      collapseBtn.setAttribute("aria-expanded", "true");
      collapseBtn.setAttribute("aria-label", "收合側欄");
      applyWidth(DEFAULT_W);
      list.innerHTML = defaultHTML;
      list.querySelectorAll(".mp-grp").forEach(function (g) { setOpen(g, g.getAttribute("data-default-open") === "true"); });
      topNodes().forEach(bindDrag);
      setCurrent("order", true);
    });
  }

  applyWidth(DEFAULT_W);
  window.setTimeout(function () { app.classList.add("is-ready"); }, 40);
  setCurrent("order", true);
  window.addEventListener("resize", function () { setCurrent(current, true); });
})();
