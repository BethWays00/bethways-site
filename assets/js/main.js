(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var pages = Array.prototype.slice.call(doc.querySelectorAll(".page"));
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll("nav a"));
  var themeBtn = doc.getElementById("theme");
  var themeMeta = doc.querySelector('meta[name="theme-color"]');
  var hamb = doc.getElementById("hamb");
  var mobileMenu = doc.getElementById("mobile");
  var main = doc.getElementById("main");
  var progress = doc.querySelector(".progress");
  var toTop = doc.querySelector(".to-top");
  var header = doc.querySelector("header");

  /* ---------------- Theme ---------------- */

  var STORAGE_KEY = "bethways-theme";

  // Venture pages live under the Bethways area of the site.
  var PARENT_PAGES = {
    thoth: "bethways",
    biblios: "bethways",
    enkai: "bethways",
    "journal-letters": "journal",
    "journal-rats": "journal",
    "journal-biolab": "journal"
  };

  function storedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function applyTheme(dark) {
    root.classList.toggle("dark", dark);
    if (themeMeta) {
      themeMeta.setAttribute("content", dark ? "#151a24" : "#f7eee3");
    }
    if (themeBtn) {
      themeBtn.textContent = dark ? "☾" : "☼";
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute(
        "aria-label",
        dark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  applyTheme(root.classList.contains("dark"));

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = !root.classList.contains("dark");
      applyTheme(dark);
      try {
        localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
      } catch (e) {}
    });
  }

  /* ---------------- Mobile menu ---------------- */

  function setMenu(open, returnFocus) {
    if (!mobileMenu || !hamb) return;
    mobileMenu.classList.toggle("open", open);
    body.classList.toggle("menu-open", open);
    hamb.textContent = open ? "×" : "☰";
    hamb.setAttribute("aria-expanded", String(open));
    hamb.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    if (!open && returnFocus) hamb.focus();
  }

  if (hamb) {
    hamb.addEventListener("click", function (event) {
      event.stopPropagation();
      setMenu(!mobileMenu.classList.contains("open"), false);
    });
  }

  doc.addEventListener("click", function (event) {
    if (!mobileMenu || !mobileMenu.classList.contains("open")) return;
    if (mobileMenu.contains(event.target) || hamb.contains(event.target)) return;
    setMenu(false, false);
  });

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && mobileMenu && mobileMenu.classList.contains("open")) {
      setMenu(false, true);
    }
  });

  /* ---------------- Router ---------------- */

  function currentId() {
    var id = (location.hash || "#home").slice(1);
    var page = id ? doc.getElementById(id) : null;
    return page && page.classList.contains("page") ? id : "home";
  }

  function showPage() {
    var id = currentId();
    var target = doc.getElementById(id);
    var parentId = PARENT_PAGES[id];

    pages.forEach(function (page) {
      page.classList.toggle("active", page === target);
    });

    navLinks.forEach(function (link) {
      var href = link.getAttribute("href");
      link.removeAttribute("aria-current");
      if (href === "#" + id) {
        link.setAttribute("aria-current", "page");
      } else if (parentId && href === "#" + parentId) {
        link.setAttribute("aria-current", "true");
      }
    });

    setMenu(false, false);
    window.scrollTo({ top: 0, behavior: "auto" });

    var heading = target.querySelector("h1");
    doc.title =
      id === "home"
        ? "Elizabeth Ojoye Ayomide | Personal Website"
        : (heading ? heading.innerText.replace(/\s+/g, " ").trim() : id) +
          " | Elizabeth Ojoye Ayomide";

    initReveal(target);
    window.requestAnimationFrame(updateScrollUi);
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      if (mobileMenu.classList.contains("open")) setMenu(false, false);
    });
  });

  window.addEventListener("hashchange", function () {
    showPage();
    if (main) {
      main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
    }
  });

  /* ---------------- Reveal on scroll ---------------- */

  var SELECTORS = [
    ".page-head > *",
    ".section > .split > *",
    ".grid > *",
    ".band",
    ".prose > h2",
    ".prose > h3",
    ".note"
  ].join(",");

  var pendingReveals = [];

  function initReveal(container) {
    if (!container) return;
    var items = Array.prototype.slice.call(container.querySelectorAll(SELECTORS));

    items.forEach(function (el) {
      if (el.dataset.revealed) return;
      el.dataset.revealed = "true";
      el.classList.add("reveal");

      var siblings = el.parentElement
        ? Array.prototype.slice.call(el.parentElement.children)
        : [];
      el.style.setProperty("--i", String(Math.min(siblings.indexOf(el), 6)));

      if (reduceMotion.matches) {
        el.classList.add("in");
      } else {
        pendingReveals.push(el);
      }
    });
  }

  // Runs on scroll instead of IntersectionObserver so sections that are jumped
  // past (anchor links, scrollbar drags) can never stay invisible.
  function revealPass() {
    if (!pendingReveals.length) return;
    var limit = window.innerHeight * 0.92;

    pendingReveals = pendingReveals.filter(function (el) {
      if (!el.isConnected) return false;
      // Elements on other pages stay queued until that page is opened again.
      if (!el.closest(".page.active")) return true;
      if (el.getBoundingClientRect().top > limit) return true;
      el.classList.add("in");
      return false;
    });
  }

  /* ---------------- Scroll UI ---------------- */

  var ticking = false;

  function updateScrollUi() {
    var y = window.pageYOffset || root.scrollTop;
    var max = Math.max(
      doc.documentElement.scrollHeight - window.innerHeight,
      1
    );

    if (progress) {
      progress.style.transform = "scaleX(" + Math.min(y / max, 1) + ")";
      progress.classList.toggle("show", y > 8);
    }
    if (header) header.classList.toggle("scrolled", y > 8);
    if (toTop) toTop.classList.toggle("visible", y > 600);

    revealPass();
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUi);
        ticking = true;
      }
    },
    { passive: true }
  );

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? "auto" : "smooth"
      });
    });
  }

  /* ---------------- Init ---------------- */

  var year = doc.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  root.classList.add("js");
  showPage();
})();
