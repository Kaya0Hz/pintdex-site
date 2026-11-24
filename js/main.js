/* PintDex website: small, dependency-free helpers. */
(function () {
  "use strict";

  // Send a Plausible custom event if analytics is loaded (no-op otherwise)
  function track(name, props) {
    if (typeof window.plausible === "function") {
      try { window.plausible(name, props ? { props: props } : undefined); } catch (e) { /* ignore */ }
    }
  }

  /* ---- Scroll reveals (skipped entirely for reduced motion) ---- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && !reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal-ready");
    var revealIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            revealIO.unobserve(en.target);
            (function (el) {
              setTimeout(function () { el.classList.remove("reveal", "in"); }, 1400);
            })(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  /* ---- Pause looping animations while they are out of view ---- */
  if ("IntersectionObserver" in window) {
    var animIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("anim-off", !en.isIntersecting); });
    }, { rootMargin: "80px 0px" });
    document.querySelectorAll(".fl, .cta, .panel, .hero h1").forEach(function (el) { animIO.observe(el); });
  }

  /* ---- Pinned app tour: swap the phone screen as each step reaches mid-screen ---- */
  var tour = document.querySelector("[data-tour]");
  if (tour && "IntersectionObserver" in window) {
    var steps = [].slice.call(tour.querySelectorAll(".tour-step"));
    var layers = [].slice.call(tour.querySelectorAll("[data-layer]"));
    var stage = tour.querySelector(".tour-stage");
    var dots = [].slice.call(tour.querySelectorAll("[data-tour-dot]"));
    var setStep = function (i) {
      dots.forEach(function (d, j) {
        if (j === i) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current");
      });
      steps.forEach(function (st, j) { st.classList.toggle("is-active", j === i); });
      layers.forEach(function (ly, j) {
        ly.classList.toggle("is-active", j === i);
        ly.setAttribute("aria-hidden", j === i ? "false" : "true");
      });
    };
    /* decode every phone screen up front so swapping never stalls on image decoding */
    tour.querySelectorAll("img").forEach(function (im) { if (im.decode) im.decode().catch(function () {}); });
    var current = -1, ticking = false;
    var update = function () {
      ticking = false;
      var mid = midLine(), best = 0, bestD = Infinity;
      steps.forEach(function (st, j) {
        var r = st.getBoundingClientRect();
        var d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestD) { bestD = d; best = j; }
      });
      if (best !== current) { current = best; setStep(best); }
    };
    /* on phones the pinned screen covers the top: read the text area under it */
    var midLine = function () {
      if (window.innerWidth <= 980) {
        var top = stage ? stage.offsetHeight + 64 : 0;
        return top + (window.innerHeight - top) * 0.4;
      }
      return window.innerHeight * 0.5;
    };
    dots.forEach(function (d, j) {
      d.addEventListener("click", function () {
        var r = steps[j].getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - midLine(), behavior: reduceMotion ? "auto" : "smooth" });
        track("Tour dot");
      });
    });
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  }

  /* ---- Mobile navigation ---- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("site-nav");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- Beer card flip demo (real app screenshots) ---- */
  var flip = document.querySelector("[data-flip]");
  var flipBtn = document.querySelector("[data-flip-btn]");
  if (flip && flipBtn) {
    var front = flip.querySelector(".front");
    var back = flip.querySelector(".back");
    var label = flipBtn.querySelector("span");
    var flipped = false;
    function setFlipped(next) {
      flipped = next;
      flip.classList.toggle("is-flipped", flipped);
      flipBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
      if (label) label.textContent = flipped ? "Flip back" : "Flip the card";
      // Only the visible side is exposed to assistive tech
      front.setAttribute("aria-hidden", flipped ? "true" : "false");
      back.setAttribute("aria-hidden", flipped ? "false" : "true");
    }
    setFlipped(false);
    var doFlip = function () {
      setFlipped(!flipped);
      flip.classList.remove("is-lifting");
      void flip.offsetWidth;
      flip.classList.add("is-lifting");
      track("Flip card demo");
    };
    flipBtn.addEventListener("click", doFlip);
    flip.addEventListener("click", doFlip); /* tapping the card flips it, like the app */
    flip.addEventListener("animationend", function () { flip.classList.remove("is-lifting"); });
  }

  /* ---- Copy buttons ---- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    /* remember the original text once, so quick repeat clicks can't leave it stuck on "Copied" */
    var idleText = btn.textContent, idleLabel = btn.getAttribute("aria-label"), resetTimer = null;
    var showFor = function (text, label) {
      btn.textContent = text;
      btn.setAttribute("aria-label", label);
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        btn.textContent = idleText;
        if (idleLabel) btn.setAttribute("aria-label", idleLabel); else btn.removeAttribute("aria-label");
      }, 1800);
    };
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy"));
      if (!target) return;
      var text = target.textContent.replace(/\s+$/, "");
      var done = function () {
        showFor("Copied", "Copied to clipboard");
        track("Copy Docker command");
      };
      var failed = function () { showFor("Press Ctrl+C", "Copy failed: select the text and press Ctrl+C"); };
      var fallback = function () {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        if (ok) done(); else failed();
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* ---- Docs: highlight the current section in the contents list ---- */
  var toc = document.querySelector(".toc");
  if (toc && "IntersectionObserver" in window) {
    var map = {};
    toc.querySelectorAll("a[href^='#']").forEach(function (a) {
      map[a.getAttribute("href").slice(1)] = a;
    });
    var sections = Object.keys(map)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
    var activeId = null;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            activeId = en.target.id;
            Object.keys(map).forEach(function (id) {
              map[id].classList.toggle("is-active", id === activeId);
              if (id === activeId) map[id].setAttribute("aria-current", "true");
              else map[id].removeAttribute("aria-current");
            });
          }
        });
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { io.observe(s); });
  }
})();
