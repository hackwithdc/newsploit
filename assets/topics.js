/* newsploit Topics and Interview tips: open one topic at a time, search, read ticks, copy and save a tip. */
(function () {
  "use strict";
  var main = document.querySelector("main.tpx");
  if (!main) return;
  var $ = function (q, r) { return [].slice.call((r || main).querySelectorAll(q)); };

  // ---- Interview tips
  if (main.classList.contains("ivp")) {
    main.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var tip = b.closest(".ivx");
      if (b.classList.contains("ivx-copy")) {
        var said = function (t) { b.textContent = t; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(tip.querySelector(".ivx-say p").textContent).then(function () { said("Copied"); }, function () { said("Couldn't copy"); });
        else said("Couldn't copy");
      } else if (b.classList.contains("ivx-note") && window.npNotes) {
        var a = tip.querySelector("h4 a");
        window.npNotes.open({ title: a.textContent, body: tip.querySelector(".ivx-say p").textContent, link: a.href, src: b.dataset.src });
      } else if (b.closest(".ivx-f")) {
        $(".ivx-f button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        $(".ivx").forEach(function (x) { x.hidden = !!b.dataset.k && x.dataset.k !== b.dataset.k; });
        $(".tpx-day").forEach(function (d) { d.hidden = !d.querySelector(".ivx:not([hidden])"); });
      }
    });
    return;
  }

  // ---- Topics
  var STEP = 10, secs = $(".tpx-sec"), rail = main.querySelector(".tpx-rail"), q = main.querySelector(".tpx-q input"), found = main.querySelector(".tpx-found");
  // the address keeps the topic (#breach); new ids stop the browser jumping past the heading
  secs.forEach(function (x) { x.dataset.k = x.id; x.id = "t-" + x.id; });
  var mark = document.createElement("i"); mark.className = "tpx-sl"; rail.append(mark);
  main.classList.add("tpx-js");
  $(".tpx-cv").forEach(function (c) { if (window.npCover) c.innerHTML = window.npCover(c.dataset.t, c.dataset.s, { lead: true }); });

  // the same read ticks as the daily edition
  var ticks = {};
  var ticksOf = function (d) { if (!ticks[d]) { try { ticks[d] = JSON.parse(localStorage.getItem("np-read-" + d) || "{}"); } catch (e) { ticks[d] = {}; } } return ticks[d]; };
  function paintRead() {
    ticks = {};
    $(".tpx-row").forEach(function (r) { r.classList.toggle("read", !!ticksOf(r.dataset.ed)[r.dataset.rid]); });
    secs.forEach(function (s) {
      var n = $(".tpx-row", s).length, c = $(".tpx-row.read", s).length;
      s.querySelector(".tpx-prog span").textContent = n + (n === 1 ? " news item" : " news items") + (c ? ", " + c + " read" : "");
      s.style.setProperty("--p", s.classList.contains("on") ? c / n : 0);
    });
  }
  function setRead(r) {
    var o = ticksOf(r.dataset.ed); o[r.dataset.rid] = 1;
    try { localStorage.setItem("np-read-" + r.dataset.ed, JSON.stringify(o)); } catch (e) {}
  }
  main.addEventListener("click", function (e) { var r = e.target.closest(".tpx-row"); if (r) setRead(r); });
  addEventListener("pageshow", function (e) { if (e.persisted) paintRead(); });

  // long topics open ten at a time
  secs.forEach(function (s) {
    var rows = $(".tpx-row", s); if (rows.length <= STEP + 2) return;
    var show = function (n) {
      rows.forEach(function (r, i) { r.hidden = i >= n; });
      $(".tpx-day", s).forEach(function (d) { d.hidden = !d.querySelector(".tpx-row:not([hidden])"); });
      var left = rows.length - n;
      if (left > 0) b.textContent = "Show " + Math.min(STEP, left) + " more"; else b.remove();
      b.dataset.n = n;
    };
    var b = document.createElement("button"); b.type = "button"; b.className = "btn tpx-more";
    s.insertBefore(b, s.querySelector(".tpx-next"));
    b.addEventListener("click", function () { var n = +b.dataset.n; show(n + STEP); rows[n].focus({ preventScroll: true }); });
    show(STEP);
  });

  function place(a) {
    mark.style.width = a.offsetWidth + "px"; mark.style.height = a.offsetHeight + "px";
    mark.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
  }
  function open(first) {
    var k = location.hash.slice(1), s = secs.find(function (x) { return x.dataset.k === k; });
    main.classList.toggle("open", !!s);
    secs.forEach(function (x) { x.classList.toggle("on", x === s); });
    $("a[data-k]", rail).forEach(function (a) {
      if (s && a.dataset.k === k) {
        a.setAttribute("aria-current", "true"); place(a);
        if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: first ? "auto" : "smooth" });
      } else a.removeAttribute("aria-current");
    });
    document.title = (s ? s.querySelector("h2").textContent : "Browse the news by topic") + " · newsploit";
    void main.offsetWidth; paintRead();
    if (!first || s) scrollTo(0, 0);
    if (!first && s) s.querySelector("h2").focus({ preventScroll: true });
  }
  main.addEventListener("click", function (e) {
    if (!e.target.closest(".tpx-back")) return;
    e.preventDefault(); history.pushState(null, "", location.pathname); open(false);
  });
  addEventListener("hashchange", function () { if (q.value) { q.value = ""; search(); } open(false); });
  addEventListener("popstate", function () { if (!location.hash) open(false); });
  addEventListener("resize", function () { var a = rail.querySelector("[aria-current]"); if (a) place(a); });

  // search every topic at once
  function search() {
    var t = q.value.trim().toLowerCase(), box = found.querySelector("div");
    main.classList.toggle("find", !!t); found.hidden = !t;
    if (!t) return;
    var hits = $(".tpx-sec .tpx-row").filter(function (r) { return r.querySelector(".tpx-tx").textContent.toLowerCase().indexOf(t) >= 0; });
    found.querySelector("h2").textContent = hits.length ? hits.length + (hits.length === 1 ? " news item" : " news items") + " for \u201c" + q.value.trim() + "\u201d" : "No news matches \u201c" + q.value.trim() + "\u201d. Try a company name or a shorter word.";
    box.replaceChildren.apply(box, hits.slice(0, 40).map(function (r) { var c = r.cloneNode(true), v = c.querySelector(".tpx-cv"); c.hidden = false; c.classList.remove("lead"); if (v) v.remove(); return c; }));
  }
  q.addEventListener("input", search);
  open(true);
})();
