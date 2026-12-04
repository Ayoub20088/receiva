(function () {
  // Links like ./#pricing from another page: go there once the pictures have their size.
  if (location.hash.length > 1) {
    var go = function () {
      var el = document.getElementById(location.hash.slice(1));
      if (el) el.scrollIntoView({ block: "start", behavior: "instant" });
    };
    go();
    window.addEventListener("load", go);
  }

  // Top bar line once the page scrolls.
  var top = document.getElementById("top");
  if (top) window.addEventListener("scroll", function () { top.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });

  // Hero: the receipt's details light up and fly to the phone, again and again.
  var scene = document.getElementById("scene");
  if (scene) {
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { scene.classList.add("on"); }
    else {
      // Only while it can be seen: no work when the hero is scrolled away or the tab is hidden.
      var visible = true;
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(scene);
      }
      var cycle = function () {
        if (!visible || document.hidden) return;
        scene.classList.add("on");
        setTimeout(function () { scene.classList.remove("on"); }, 5200);
      };
      setTimeout(cycle, 700);
      setInterval(cycle, 6400);
    }
  }

  // Dark / light comparison.
  var compare = document.getElementById("compare");
  if (compare) {
    var range = compare.querySelector("input");
    range.addEventListener("input", function () { compare.style.setProperty("--cut", range.value + "%"); });
  }

  // Copy the email address.
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); };
      try { navigator.clipboard.writeText(b.dataset.copy).then(done, function () { select(b); }); }
      catch (e) { select(b); }
    });
  });
  function select(b) {
    var code = b.parentNode.querySelector("code");
    var r = document.createRange(); r.selectNodeContents(code);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  // Sections slide up a little as they come into view.
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("low"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".rise").forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("low"); io.observe(el); }
    });
  }
})();

// Menu button: open and close the list of pages.
(function () {
  var btn = document.querySelector(".menu-btn"), menu = document.getElementById("menu");
  if (!btn || !menu) return;
  function set(open, fromKeyboard) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    // With the keyboard, focus goes into the list when it opens and back to the button when it closes.
    if (fromKeyboard) { if (open) { var first = menu.querySelector("a"); if (first) first.focus(); } else { btn.focus(); } }
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); set(menu.hidden, e.detail === 0); });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") set(false); });
  document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) set(false, true); });
  // Tabbing past the last link closes the list.
  menu.addEventListener("focusout", function (e) { if (!menu.hidden && e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) set(false); });
})();
