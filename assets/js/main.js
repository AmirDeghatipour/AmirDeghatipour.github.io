/* Builds the header/footer from config.js + theme + menu + giant title
   + stacked panels + gallery + typing effect.
   The code is split into small functions, one per feature; the very last block ("Start") runs them in order. */
(function () {
  "use strict";

  const S = window.SITE || {};
  const root = document.documentElement;
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function norm(p) { return (p || "").split("/").pop().replace(/\.html$/, "").replace(/[?#].*$/, "") || "index"; }
  const page = norm(location.pathname);
  /* Detail pages (e.g. project pages) can set <body data-nav="projects">
     so that the matching menu tab stays highlighted. */
  const navPage = document.body.getAttribute("data-nav") || page;

  const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }

  /* Runs fn at most once per screen frame (keeps scrolling and resizing smooth) */
  function perFrame(fn) {
    let queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  /* ----------------------------------------------------------
     Icons (links on the Contact page and under the Home buttons)
     ---------------------------------------------------------- */
  const ICONS = {
    scholar:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    orcid:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="3" fill="currentColor"/><path d="M3.5 7.5 12 13.5l8.5-6" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--panel,#fff)"/></svg>'
  };

  function linkHTML(l) {
    const external = /^https?:/.test(l.href);
    return '<a class="soc soc-' + l.icon + '" href="' + l.href + '" aria-label="' + l.label + '"' +
      (external ? ' target="_blank" rel="noopener"' : "") + ">" +
      '<span class="ico">' + (ICONS[l.icon] || "") + "</span><span>" + l.label + "</span></a>";
  }

  /* ----------------------------------------------------------
     Header: name (left) | menu + theme + CV (right)
     ---------------------------------------------------------- */
  function buildHeader() {
    if (!header) return;
    const logo = '<a class="brand" href="index.html" aria-label="Home">' + (S.brand || "") + "</a>";
    const nav = (S.nav || []).map(function (n) {
      const active = norm(n.href) === navPage ? ' class="active" aria-current="page"' : "";
      return '<a href="' + n.href + '"' + active + ">" + n.label + "</a>";
    }).join("");
    const cvMobile = S.cv ? '<div class="nav-extra"><a class="cv-link" href="' + S.cv + '" download="Amir_Deghatipour_CV.pdf">CV ↓</a></div>' : "";
    header.innerHTML =
      '<div class="header-inner">' + logo +
        '<div class="header-right">' +
          '<nav class="nav" id="nav">' + nav + cvMobile + "</nav>" +
          '<button class="icon-btn" id="theme-toggle" aria-label="Toggle theme" title="Light / Dark"></button>' +
          (S.cv ? '<a class="cv-btn" href="' + S.cv + '" download="Amir_Deghatipour_CV.pdf">CV ↓</a>' : "") +
          '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false">☰</button>' +
        "</div>" +
      "</div>";
  }

  /* Every .social element is filled; if it has data-icons, only those icons are used, in that order */
  function fillSocial() {
    [].forEach.call(document.querySelectorAll(".social"), function (box) {
      const want = (box.getAttribute("data-icons") || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      const all = S.links || [];
      const list = want.length
        ? want.map(function (k) { return all.filter(function (l) { return l.icon === k; })[0]; }).filter(Boolean)
        : all;
      box.innerHTML = list.map(linkHTML).join("");
    });
  }

  /* ----------------------------------------------------------
     Gallery: a strip that scrolls by itself AND can be swiped, dragged or moved with the arrow buttons.
     It is built from three copies of the photos so it can loop in both directions.
     The auto-scroll stops while the mouse is over it, while it is touched or focused, after any manual move
     (for a few seconds), when it is off screen, and when the tab is in the background.
     data-speed = pixels per second (0 = no auto-scroll).
     ---------------------------------------------------------- */
  function initGallery(g) {
    const track = document.createElement("div");
    track.className = "track";
    while (g.firstChild) {
      if (g.firstChild.nodeType === 1) track.appendChild(g.firstChild); else g.removeChild(g.firstChild);
    }
    const originals = [].slice.call(track.children);
    originals.forEach(function (f) {
      if (f.classList.contains("shot") && !f.classList.contains("empty")) {
        const capEl = f.querySelector("figcaption");
        f.setAttribute("tabindex", "0");
        f.setAttribute("role", "button");
        f.setAttribute("aria-label", "Open photo" + (capEl ? ": " + capEl.textContent.replace(/\s+/g, " ").trim() : ""));
      }
    });
    function copies(first) {          /* copy of every photo, hidden from screen readers and the Tab key */
      originals.forEach(function (f) {
        const c = f.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        c.setAttribute("tabindex", "-1");
        c.removeAttribute("role");
        c.removeAttribute("aria-label");
        if (first) track.insertBefore(c, track.firstChild); else track.appendChild(c);
      });
    }
    copies(false);
    copies(true);                     /* result: [copy][originals][copy] */
    g.appendChild(track);
    g.setAttribute("role", "region");
    g.setAttribute("aria-label", "Photo gallery");

    let setW = 0;                     /* width of one full set of photos (including the gap) */
    function measure() {
      const kids = track.children, n = originals.length;
      setW = kids[n].offsetLeft - kids[0].offsetLeft;
    }
    function wrap() {                 /* keep the view inside the middle set so it never runs out */
      if (!setW) return;
      if (g.scrollLeft >= 2 * setW) g.scrollLeft -= setW;
      else if (g.scrollLeft < 1) g.scrollLeft += setW;
    }

    let speed = parseFloat(g.getAttribute("data-speed"));
    if (isNaN(speed)) speed = 40;
    const playing = speed > 0 && !reduceMotion;   /* no auto-scroll for people who asked for reduced motion */
    let hover = false, holdUntil = 0, pos = 0, last = 0, running = false, onScreen = true;
    function hold(ms) { holdUntil = Date.now() + (ms || 4000); }

    function frame(t) {
      if (!onScreen || document.hidden) { running = false; return; }   /* sleep: nobody is looking */
      const dt = last ? Math.min(t - last, 60) : 0;
      last = t;
      if (playing && !hover && Date.now() > holdUntil && !g.classList.contains("dragging")) {
        if (Math.abs(g.scrollLeft - pos) > 1.5) pos = g.scrollLeft;   /* the user moved it: follow */
        pos += speed * dt / 1000;
        g.scrollLeft = pos;
        wrap();
        pos = g.scrollLeft;
      } else {
        pos = g.scrollLeft;
      }
      requestAnimationFrame(frame);
    }
    function start() {
      if (running) return;
      running = true; last = 0;
      requestAnimationFrame(frame);
    }

    /* Arrow buttons on both sides of the strip */
    const wrapBox = document.createElement("div");
    wrapBox.className = "gallery-wrap";
    g.parentNode.insertBefore(wrapBox, g);
    wrapBox.appendChild(g);
    wrapBox.insertAdjacentHTML("beforeend",
      '<button class="gal-arrow gal-prev" type="button" aria-label="Previous photos">←</button>' +
      '<button class="gal-arrow gal-next" type="button" aria-label="Next photos">→</button>');
    function step(dir) {
      hold(6000);
      const shot = track.querySelector(".shot");
      const w = shot ? shot.offsetWidth + 14 : 300;
      g.scrollBy({ left: dir * Math.max(w, Math.round(g.clientWidth * 0.7)), behavior: reduceMotion ? "auto" : "smooth" });
    }
    wrapBox.querySelector(".gal-prev").addEventListener("click", function () { step(-1); });
    wrapBox.querySelector(".gal-next").addEventListener("click", function () { step(1); });

    /* Stop only for hovering pointers; touch browsers may synthesize mouse events. */
    if (window.PointerEvent) {
      g.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") hover = true; });
      g.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { hover = false; hold(300); } });
    } else {
      g.addEventListener("mouseenter", function () { hover = true; });
      g.addEventListener("mouseleave", function () { hover = false; hold(300); });
    }
    g.addEventListener("focusin", function () { hold(8000); });
    g.addEventListener("touchstart", function () { hold(5000); }, { passive: true });
    g.addEventListener("touchend", function () { hold(500); }, { passive: true });
    g.addEventListener("touchcancel", function () { hold(500); }, { passive: true });
    g.addEventListener("wheel", function () { hold(4000); }, { passive: true });
    g.addEventListener("scroll", wrap, { passive: true });

    /* Drag with the mouse (touch screens already swipe natively) */
    let startX = 0, startLeft = 0, down = false, moved = false;
    g.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = g.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; g.classList.add("dragging"); }
      if (moved) { g.scrollLeft = startLeft - dx; hold(4000); }
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; g.classList.remove("dragging");
    });
    /* a drag must not open the photo */
    g.addEventListener("click", function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    g.addEventListener("dragstart", function (e) { e.preventDefault(); });

    function remeasure() { const r = g.scrollLeft - setW; measure(); g.scrollLeft = setW + r; }
    measure(); g.scrollLeft = setW; pos = g.scrollLeft;
    window.addEventListener("load", remeasure);
    window.addEventListener("resize", perFrame(remeasure));

    /* Run the animation only while the gallery is visible and the tab is in front */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (onScreen) start();
      }).observe(g);
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden && onScreen) start(); });
    start();
  }

  /* ----------------------------------------------------------
     Gallery lightbox: clicking (or pressing Enter/Space on) a photo opens it large
     ---------------------------------------------------------- */
  function initLightbox() {
    document.addEventListener("click", function (e) {
      const f = e.target.closest && e.target.closest(".shot");
      if (!f || f.classList.contains("empty")) return;
      const img = f.querySelector("img"); if (!img) return;
      const cap = f.querySelector("figcaption");
      const opener = document.activeElement;
      const box = document.createElement("div");
      box.className = "lightbox";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", "Enlarged photo");
      box.tabIndex = -1;
      /* img.src is the largest version of the photo (currentSrc could be the small one) */
      box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close enlarged photo">×</button><img src="' + esc(img.src) + '" alt="' + esc(img.getAttribute("alt") || "") + '">' + (cap ? "<p>" + cap.innerHTML + "</p>" : "");
      const closeButton = box.querySelector(".lightbox-close");
      function close() {
        box.remove();
        document.removeEventListener("keydown", onKey);
        if (opener && opener.focus) opener.focus();
      }
      function onKey(ev) {
        if (ev.key === "Escape") { close(); return; }
        if (ev.key === "Tab") {
          ev.preventDefault();
          closeButton.focus();
        }
      }
      box.addEventListener("click", close);
      document.addEventListener("keydown", onKey);
      document.body.appendChild(box);
      closeButton.focus();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      const f = e.target.classList && e.target.classList.contains("shot") ? e.target : null;
      if (!f) return;
      e.preventDefault();
      f.click();
    });
  }

  /* ----------------------------------------------------------
     Skills grid (Skills & Qualifications page): built from SITE.skills in config.js.
     Each skill shows its icon (assets/img/icons/<icon>) above its name; if the icon file is
     missing, a small badge with the skill's initials is shown instead.
     ---------------------------------------------------------- */
  function initials(name) {
    const w = String(name).replace(/[^A-Za-z0-9+# ]/g, "").split(/\s+/).filter(Boolean);
    return esc((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || "?").slice(0, 2)).toUpperCase());
  }
  function buildSkills() {
    const skillsRoot = document.getElementById("skills-root");
    if (!skillsRoot) return;

    /* One row per skill group: label on the left, skills on the right */
    const rows = (S.skills || []).map(function (g) {
      const items = (g.items || []).map(function (it) {
        /* items with a "level" (e.g. spoken languages) are text-only: name + level badge */
        if (it.level) return '<span class="lang"><b>' + esc(it.name) + "</b><em>" + esc(it.level) + "</em></span>";

        const ico = it.icon
          ? '<img src="assets/img/icons/' + esc(it.icon) + '" alt="" width="56" height="56" loading="lazy">'
          : '<span class="skill-fallback">' + initials(it.name) + "</span>";
        return '<div class="skill"><span class="skill-ico" data-initials="' + initials(it.name) + '">' + ico + '</span><span class="skill-name">' + esc(it.name) + "</span></div>";
      }).join("");
      return '<div class="skill-row"><h3 class="skill-heading"><span>' + esc(g.title) + '</span></h3><div class="skills">' + items + "</div></div>";
    });
    skillsRoot.innerHTML = rows.join("");

    /* Broken / missing icon file -> initials badge */
    [].forEach.call(skillsRoot.querySelectorAll(".skill-ico img"), function (img) {
      img.addEventListener("error", function () {
        const box = img.parentNode;
        box.innerHTML = '<span class="skill-fallback">' + box.getAttribute("data-initials") + "</span>";
      });
    });
  }

  function buildFooter() {
    if (footer) footer.innerHTML = '<div class="wrap">© ' + new Date().getFullYear() + " " + (S.brand || "") + " — " + (S.footer || "") + "</div>";
  }

  /* ----------------------------------------------------------
     Light / dark theme (also updates the browser-bar color on phones)
     ---------------------------------------------------------- */
  function initTheme() {
    const btn = document.getElementById("theme-toggle");
    const meta = document.querySelector('meta[name="theme-color"]');
    function sync() {
      const dark = root.getAttribute("data-theme") === "dark";
      if (btn) btn.textContent = dark ? "☀" : "☾";
      if (meta) meta.setAttribute("content", dark ? "#000000" : "#faf6f1");
    }
    sync();
    if (btn) btn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme-v3", next); } catch (e) {}
      sync();
    });
  }

  /* ----------------------------------------------------------
     Mobile / tablet menu
     ---------------------------------------------------------- */
  let menu = null, navEl = null;        /* found in initMenu(), after the header has been built */
  function setMenu(open) {
    if (!menu || !navEl) return;
    navEl.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    menu.textContent = open ? "✕" : "☰";
  }
  function initMenu() {
    menu = document.getElementById("menu-btn");
    navEl = document.getElementById("nav");
    if (!menu || !navEl) return;
    menu.addEventListener("click", function () { setMenu(!navEl.classList.contains("open")); });
    /* Close after choosing a link, when clicking elsewhere, on Esc, or when resizing to desktop */
    navEl.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", function (e) {
      if (navEl.classList.contains("open") && !e.target.closest("#nav") && !e.target.closest("#menu-btn")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* ----------------------------------------------------------
     Shortcuts ("On this page" dots): the blob and the highlighted dot follow the section being read
     ---------------------------------------------------------- */
  const toc = document.querySelector(".toc");
  const tocLinks = toc ? [].slice.call(toc.querySelectorAll("a")) : [];
  let tocTargets = [];
  let tocBlob = null;
  function initToc() {
    if (!toc) return;
    tocBlob = document.createElement("i");          /* the orange blob that glides to the current section */
    tocBlob.className = "toc-blob";
    tocBlob.setAttribute("aria-hidden", "true");
    toc.insertBefore(tocBlob, toc.firstChild);
    tocLinks.forEach(function (a) { a.setAttribute("aria-label", a.textContent.replace(/\s+/g, " ").trim()); });
    tocTargets = tocLinks.map(function (a) { return document.getElementById((a.getAttribute("href") || "").replace("#", "")); });
  }
  function spy() {
    if (!toc) return;
    const y = window.innerHeight * 0.4;
    let cur = 0;
    tocTargets.forEach(function (t, i) {
      if (t && t.getBoundingClientRect().top <= y) cur = i;
    });
    tocLinks.forEach(function (a, i) {
      a.classList.toggle("active", i === cur);
      if (i === cur) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
    tocBlob.style.transform = "translateY(" + cur * 30 + "px)";   /* 30px = height of one dot on desktop */
    toc.classList.toggle("show", (window.pageYOffset || 0) > 200);
    if (footer) {
      const r = footer.getBoundingClientRect();
      toc.classList.toggle("footer-visible", r.top < window.innerHeight && r.bottom > 0);
    }
  }

  /* Clicking a shortcut (e.g. on About): smooth-scroll to the target panel */
  function initTocClicks() {
    document.addEventListener("click", function (e) {
      const a = e.target.closest && e.target.closest(".toc a");
      if (!a) return;
      const id = (a.getAttribute("href") || "").replace("#", "");
      const p = id && document.getElementById(id);
      if (!p || !p.classList.contains("panel")) return;
      e.preventDefault();
      const stack = p.parentNode;
      const panels = [].filter.call(stack.children, function (c) { return c.classList.contains("panel"); });
      const idx = panels.indexOf(p);
      let y = stack.getBoundingClientRect().top + (window.pageYOffset || 0);
      for (let j = 0; j <= idx; j++) {
        y += parseFloat(getComputedStyle(panels[j]).marginTop) || 0;
        if (j < idx) y += panels[j].offsetHeight;
      }
      const hh = header ? header.offsetHeight : 84;
      const stuck = Math.max(parseFloat(p.style.top) || 0, hh);
      window.scrollTo({ top: Math.max(0, y - stuck), behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ----------------------------------------------------------
     Header gets a background after a little scrolling
     ---------------------------------------------------------- */
  function panelAtHeader() {
    if (!header || page === "index") return false;
    const panels = document.querySelectorAll(".stack > .panel");
    const edge = header.offsetHeight + 1;
    for (let i = 0; i < panels.length; i++) {
      const rect = panels[i].getBoundingClientRect();
      if (rect.top <= edge && rect.bottom > 0) return true;
    }
    return false;
  }
  function onScroll() {
    const y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      const mobile = window.matchMedia && window.matchMedia("(max-width: 700px)").matches;
      const panelGlass = panelAtHeader();
      const menuOpen = navEl && navEl.classList.contains("open");
      header.classList.toggle("solid", y > 40);
      header.classList.toggle("panel-glass", panelGlass || menuOpen || (!mobile && y <= 40));
      header.classList.toggle("mobile-top", mobile && y <= 40 && !panelGlass && !menuOpen);
    }
    spy();
  }

  /* ----------------------------------------------------------
     Giant title: sizes it to fill a fraction of the page width
     data-fit   = width fraction (e.g. .5 = half the width)
     data-fit-h = maximum fraction of the page height
     ---------------------------------------------------------- */
  function fitGiant() {
    const els = document.querySelectorAll(".giant");
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const box = el.parentNode;
      const maxW = box.clientWidth * (parseFloat(el.getAttribute("data-fit")) || 0.96);
      const maxH = window.innerHeight * (parseFloat(el.getAttribute("data-fit-h")) || 0.36);
      el.style.fontSize = "100px";
      const w = el.offsetWidth, h = el.offsetHeight;
      if (w > 0 && h > 0) el.style.fontSize = (100 * Math.min(maxW / w, maxH / h)) + "px";
    }
  }

  /* ----------------------------------------------------------
     Stacked panels: inner-page panels overlap the header slightly to reveal their color.
     A panel taller than the screen sticks from the bottom instead, so its content stays visible.
     ---------------------------------------------------------- */
  function layoutStack() {
    const hh = header ? header.offsetHeight : 84;
    const mobileLayout = window.matchMedia && window.matchMedia("(max-width: 960px)").matches;
    const headerOverlap = page === "index" ? 0 : 18;
    const stacks = document.querySelectorAll(".stack");
    for (let s = 0; s < stacks.length; s++) {
      const sv = parseFloat(getComputedStyle(stacks[s]).getPropertyValue("--strip"));
      const strip = isNaN(sv) ? 0 : sv;
      const panels = [].filter.call(stacks[s].children, function (c) { return c.classList.contains("panel"); });
      const isHomeStack = stacks[s].previousElementSibling && stacks[s].previousElementSibling.classList.contains("stage--home");
      if (isHomeStack && panels.length) {
        const lastPanel = panels[panels.length - 1];
        lastPanel.style.minHeight = "";
        if (mobileLayout) {
          const stackBottom = stacks[s].getBoundingClientRect().bottom + (window.pageYOffset || 0);
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const stackBottomAtEnd = stackBottom - maxScroll;
          const lastPanelTop = hh + (panels.length - 1) * strip;
          lastPanel.style.minHeight = Math.max(lastPanel.offsetHeight, stackBottomAtEnd - lastPanelTop) + "px";
        }
      }
      for (let i = 0; i < panels.length; i++) {
        const desired = hh - headerOverlap + i * strip;
        const maxTop = window.innerHeight - panels[i].offsetHeight;
        panels[i].style.top = Math.min(desired, maxTop) + "px";
      }
    }
  }

  function relayout() { fitGiant(); layoutStack(); spy(); }

  /* ----------------------------------------------------------
     Typing effect: type, pause, delete, then the next phrase
     ---------------------------------------------------------- */
  function initTyping() {
    const el = document.getElementById("typing");
    const T = S.typing || {};
    const phrases = T.phrases || [];
    if (!el || !phrases.length) return;
    if (reduceMotion) { el.textContent = phrases[0]; return; }
    const typeSpeed = T.typeSpeed || 75;
    const deleteSpeed = T.deleteSpeed || 40;
    const pause = T.pause || 1500;
    const gap = T.gap || 350;
    let i = 0, j = 0, deleting = false;
    (function tick() {
      const word = phrases[i];
      if (!deleting) {
        j++;
        el.textContent = word.slice(0, j);
        if (j === word.length) { deleting = true; setTimeout(tick, pause); return; }
        setTimeout(tick, typeSpeed);
      } else {
        j--;
        el.textContent = word.slice(0, j);
        if (j === 0) { deleting = false; i = (i + 1) % phrases.length; setTimeout(tick, gap); return; }
        setTimeout(tick, deleteSpeed);
      }
    })();
  }

  /* ==========================================================
     Start (the order matters: the header must exist before the menu and theme button are wired)
     ========================================================== */
  buildHeader();
  fillSocial();
  [].forEach.call(document.querySelectorAll(".gallery"), initGallery);
  initLightbox();
  buildSkills();
  buildFooter();
  initTheme();
  initMenu();
  initToc();
  initTocClicks();

  const scheduleScroll = perFrame(onScroll);
  const scheduleLayout = perFrame(function () { relayout(); onScroll(); });
  window.addEventListener("scroll", scheduleScroll, { passive: true });
  window.addEventListener("resize", scheduleLayout);
  onScroll();

  relayout();
  window.addEventListener("load", relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  initTyping();
})();
