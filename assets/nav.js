/* 20261129 宇智速官網選單動效（預覽） */
(function () {
  var reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduced() { return reduceMq.matches; }

  function moveIndicator(root, ind, el, instant) {
    if (!root || !ind) return;
    if (!el) {
      ind.style.opacity = "0";
      return;
    }
    var rr = root.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    var x = r.left - rr.left + root.scrollLeft;
    var y = r.top - rr.top + root.scrollTop;
    var apply = function () {
      ind.style.width = Math.max(0, r.width) + "px";
      ind.style.height = Math.max(0, r.height) + "px";
      ind.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
      ind.style.opacity = "1";
    };
    if (instant || reduced()) {
      var prev = ind.style.transition;
      ind.style.transition = "none";
      apply();
      void ind.offsetWidth;
      ind.style.transition = prev;
    } else {
      apply();
    }
  }

  function initDrawer() {
    var body = document.body;
    var btn = document.getElementById("menu-btn");
    var drawer = document.getElementById("side-drawer");
    var overlay = document.getElementById("drawer-overlay");
    var closeBtn = document.getElementById("drawer-close");
    if (!btn || !drawer || !overlay || !closeBtn) return null;
    var lastFocus = null;

    function openMenu() {
      lastFocus = document.activeElement;
      body.classList.add("menu-open");
      drawer.setAttribute("aria-hidden", "false");
      overlay.setAttribute("aria-hidden", "false");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "關閉選單");
      closeBtn.focus();
      window.setTimeout(function () { updateDrawerIndicator(true); }, 40);
    }
    function closeMenu() {
      body.classList.remove("menu-open");
      drawer.setAttribute("aria-hidden", "true");
      overlay.setAttribute("aria-hidden", "true");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "開啟選單");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function toggleMenu() {
      if (body.classList.contains("menu-open")) closeMenu();
      else openMenu();
    }

    btn.addEventListener("click", toggleMenu);
    closeBtn.addEventListener("click", closeMenu);
    overlay.addEventListener("click", closeMenu);
    document.querySelectorAll("[data-menu-link]").forEach(function (el) {
      el.addEventListener("click", function () { closeMenu(); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("menu-open")) closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.matchMedia("(min-width: 960px)").matches && body.classList.contains("menu-open")) {
        closeMenu();
      }
    });
    return { openMenu: openMenu, closeMenu: closeMenu, drawer: drawer };
  }

  var drawerNav = document.querySelector(".drawer-nav");
  var drawerInd = drawerNav ? drawerNav.querySelector(".drawer-ind") : null;
  var topNav = document.getElementById("top-nav");
  var topInd = topNav ? topNav.querySelector(".nav-ind") : null;
  var hoverEl = null;
  var activeId = null;
  var pinnedId = null;
  var pinTimer = null;

  function pageKind() {
    var path = (location.pathname || "").split("/").pop() || "index.html";
    if (path === "demo.html") return "demo";
    return "index";
  }

  function spySections() {
    var seen = {};
    var list = [];
    document.querySelectorAll("[data-spy]").forEach(function (a) {
      var id = a.getAttribute("data-spy");
      if (!id || seen[id] || id === "top") return;
      var sec = document.getElementById(id);
      if (sec) {
        seen[id] = true;
        list.push({ id: id, el: sec });
      }
    });
    return list;
  }

  function currentSpyId() {
    if (pageKind() === "demo") return null;
    if (pinnedId && document.getElementById(pinnedId)) return pinnedId;
    var sections = spySections();
    if (!sections.length) return null;
    var nav = document.querySelector("header.nav");
    var line = (nav ? nav.getBoundingClientRect().bottom : 66) + 48;
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].el.getBoundingClientRect().top <= line) current = sections[i].id;
    }
    var doc = document.documentElement;
    var maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    var y = window.scrollY || doc.scrollTop || 0;
    if (y >= maxScroll - 4 && sections.length) {
      for (var j = sections.length - 1; j >= 0; j--) {
        var r = sections[j].el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 40) return sections[j].id;
      }
      return sections[sections.length - 1].id;
    }
    return current;
  }

  function topTarget() {
    if (hoverEl && topNav.contains(hoverEl)) return hoverEl;
    if (pageKind() === "demo") {
      return topNav ? topNav.querySelector('a[href$="demo.html"]') : null;
    }
    if (activeId) {
      return topNav ? topNav.querySelector('[data-spy="' + activeId + '"]') : null;
    }
    return null;
  }

  function drawerTarget() {
    if (!drawerNav) return null;
    if (pageKind() === "demo") {
      return drawerNav.querySelector('a[href$="demo.html"]');
    }
    if (activeId) {
      return drawerNav.querySelector('[data-spy="' + activeId + '"]');
    }
    var home = drawerNav.querySelector('[data-spy="top"]');
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (y < 40 && home) return home;
    return null;
  }

  function markOn(scope, el) {
    if (!scope) return;
    scope.querySelectorAll("a.is-on").forEach(function (a) {
      a.classList.remove("is-on");
      a.removeAttribute("aria-current");
    });
    if (el && el.tagName === "A") {
      el.classList.add("is-on");
      el.setAttribute("aria-current", "page");
    }
  }

  function openGroupFor(el) {
    if (!el) return;
    var group = el.closest(".drawer-group");
    if (group && !group.classList.contains("is-open")) {
      setGroup(group, true);
    }
  }

  function setGroup(group, open) {
    group.classList.toggle("is-open", open);
    var btn = group.querySelector(".drawer-acc");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function updateTopIndicator(instant) {
    if (!topNav || !topInd) return;
    var el = topTarget();
    markOn(topNav, el);
    moveIndicator(topNav, topInd, el, instant);
  }

  function updateDrawerIndicator(instant) {
    if (!drawerNav || !drawerInd) return;
    var el = drawerTarget();
    if (el) openGroupFor(el);
    markOn(drawerNav, el);
    moveIndicator(drawerNav, drawerInd, drawerTarget(), instant);
  }

  function refresh(instant) {
    activeId = currentSpyId();
    updateTopIndicator(instant);
    updateDrawerIndicator(instant);
  }

  function initAccordion() {
    if (!drawerNav) return;
    drawerNav.querySelectorAll(".drawer-acc").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.closest(".drawer-group");
        if (!group) return;
        setGroup(group, !group.classList.contains("is-open"));
        window.setTimeout(function () { updateDrawerIndicator(reduced()); }, reduced() ? 0 : 460);
      });
    });
  }

  function initTopHover() {
    if (!topNav) return;
    topNav.querySelectorAll("a.nav-link").forEach(function (a) {
      a.addEventListener("mouseenter", function () {
        hoverEl = a;
        updateTopIndicator(false);
      });
      a.addEventListener("focus", function () {
        hoverEl = a;
        updateTopIndicator(false);
      });
    });
    topNav.addEventListener("mouseleave", function () {
      hoverEl = null;
      updateTopIndicator(false);
    });
    topNav.addEventListener("focusout", function (e) {
      if (!topNav.contains(e.relatedTarget)) {
        hoverEl = null;
        updateTopIndicator(false);
      }
    });
  }

  function initPinOnClick() {
    document.querySelectorAll("a[data-spy]").forEach(function (a) {
      a.addEventListener("click", function () {
        var id = a.getAttribute("data-spy");
        if (!id || id === "top" || !document.getElementById(id)) return;
        pinnedId = id;
        if (pinTimer) window.clearTimeout(pinTimer);
        pinTimer = window.setTimeout(function () {
          pinnedId = null;
          refresh(false);
        }, 1400);
        refresh(true);
      });
    });
  }

  initDrawer();
  initAccordion();
  initTopHover();
  initPinOnClick();
  refresh(true);

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      refresh(false);
    });
  }, { passive: true });

  window.addEventListener("resize", function () { refresh(true); });
  if (typeof ResizeObserver !== "undefined") {
    if (topNav) new ResizeObserver(function () { updateTopIndicator(true); }).observe(topNav);
    if (drawerNav) new ResizeObserver(function () { updateDrawerIndicator(true); }).observe(drawerNav);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { refresh(true); });
  }
  window.addEventListener("load", function () { refresh(true); });
  window.addEventListener("hashchange", function () {
    window.setTimeout(function () { refresh(false); }, 50);
  });
})();
