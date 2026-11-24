// PintDex site: small enhancements only. Everything works without this file.
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Copy button for code blocks ---------- */
  document.querySelectorAll(".code").forEach(function (box) {
    var btn = box.querySelector(".copy");
    if (!btn || !navigator.clipboard) return;
    btn.hidden = false;
    btn.addEventListener("click", function () {
      navigator.clipboard.writeText(box.querySelector("code").textContent).then(function () {
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    root.classList.add("reveal-on");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Pinned scroll tour ---------- */
  var track = document.querySelector(".tour-track");
  if (!track) return;
  var stage = track.querySelector(".tour-stage");
  var shots = track.querySelectorAll(".shot");
  var steps = track.querySelectorAll(".tour-step");
  var dotsBox = track.querySelector(".tour-dots");
  var count = steps.length;
  var current = -1;
  var ticking = false;

  // The tour needs enough screen height to show the phone and text together.
  var tallEnough = window.matchMedia("(min-height: 560px)");

  var dots = [];
  for (var i = 0; i < count; i++) {
    var d = document.createElement("button");
    d.type = "button";
    d.className = "tour-dot";
    d.setAttribute("aria-label", "Show step " + (i + 1) + " of " + count);
    d.addEventListener("click", scrollToStep.bind(null, i));
    dotsBox.appendChild(d);
    dots.push(d);
  }

  function enabled() {
    return !reduceMotion.matches && tallEnough.matches;
  }

  function scrollable() {
    return Math.max(1, track.offsetHeight - stage.offsetHeight);
  }

  function scrollToStep(i) {
    var top = track.getBoundingClientRect().top + window.scrollY;
    var y = top + ((i + 0.5) / count) * scrollable();
    window.scrollTo({ top: Math.round(y), behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  function setStep(i) {
    if (i === current) return;
    var prev = current;
    current = i;
    track.setAttribute("data-step", i);
    track.classList.toggle("going-back", prev > i);
    for (var s = 0; s < shots.length; s++) {
      var n = +shots[s].getAttribute("data-step");
      shots[s].classList.toggle("is-active", n === i);
      shots[s].classList.toggle("is-past", n < i);
    }
    for (var t = 0; t < count; t++) {
      steps[t].classList.toggle("is-active", t === i);
      dots[t].classList.toggle("is-active", t === i);
      if (t === i) dots[t].setAttribute("aria-current", "step");
      else dots[t].removeAttribute("aria-current");
    }
  }

  function update() {
    ticking = false;
    var p = -track.getBoundingClientRect().top / scrollable();
    var i = Math.floor(Math.min(0.9999, Math.max(0, p)) * count);
    setStep(i);
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  function apply() {
    if (enabled()) {
      root.classList.add("tour-on");
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      current = -1;
      update();
    } else {
      root.classList.remove("tour-on");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  }

  function watch(mq) {
    if (mq.addEventListener) mq.addEventListener("change", apply);
    else if (mq.addListener) mq.addListener(apply);
  }
  watch(reduceMotion);
  watch(tallEnough);
  apply();
})();
