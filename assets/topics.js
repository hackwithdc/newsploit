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

  // ---- today's news or all of it. "Today" is the newest edition; before the morning edition is out, it says so
  var NEW = main.dataset.newest, when = main.querySelector(".tpx-when"), mode = "all";
  try { if (sessionStorage.getItem("np-when") === "today") mode = "today"; } catch (e) {}
  var asDay = function (iso, o) { var p = iso.split("-"); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("en-GB", o || { weekday: "long", day: "numeric", month: "long" }).replace(",", ""); };
  var now = new Date(), fresh = new Date(NEW + "T00:00") >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var newDay = asDay(NEW), WORD = fresh ? "today" : "on " + asDay(NEW, { day: "numeric", month: "short" });
  var rowsOf = function (s, m) { return $(".tpx-row", s).filter(function (r) { return m !== "today" || r.dataset.ed === NEW; }); };
  var hashOf = function (k, list) { return "#" + k + (mode === "today" ? "/today" : "") + (list ? "/all" : ""); };
  var items = function (n) { return n + (n === 1 ? " news item" : " news items"); };
  when.querySelector("[data-m=today]").textContent = fresh ? "Today" : "Latest day";
  secs.forEach(function (s) {
    s._new = rowsOf(s, "today").length;
    var none = document.createElement("div"); none.className = "tpx-none";
    none.innerHTML = "<p></p><a class=\"btn\" href=\"#" + s.dataset.k + "/all\"></a>";
    none.firstChild.textContent = "Nothing new in " + s.querySelector("h2").textContent + " " + WORD + ".";
    none.lastChild.textContent = "See all " + items($(".tpx-row", s).length);
    s.insertBefore(none, s.querySelector(".tpx-day"));
  });
  $(".tpx-tile").forEach(function (t) {
    var s = secs.find(function (x) { return "#" + x.dataset.k === t.getAttribute("href"); }), news = t.querySelector(".tpx-new"), n = t.querySelector(".tpx-n"), top = rowsOf(s, "today")[0];
    t._s = s; t._all = [news.textContent, n.textContent]; t._new = top ? top.querySelector("strong").textContent : "Nothing new " + WORD + ".";
    if (s._new) { var b = document.createElement("span"); b.className = "tpx-td"; b.textContent = s._new + " new " + WORD; t.insertBefore(b, news); }
  });
  function setMode(m) {
    mode = m; try { sessionStorage.setItem("np-when", m); } catch (e) {}
    var day = m === "today";
    main.classList.toggle("tpx-today", day);
    $("button", when).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.m === m); });
    when.querySelector("p").textContent = !day ? "Everything since " + asDay(main.dataset.first) + "." : fresh ? "Only news from " + newDay + "." : "Today's news isn't out yet. This is from " + newDay + ".";
    $(".tpx-tile").forEach(function (t) {
      var none = day && !t._s._new;
      t.classList.toggle("none", none);
      t.setAttribute("href", none ? "#" + t._s.dataset.k : hashOf(t._s.dataset.k));
      t.querySelector(".tpx-new").textContent = day ? t._new : t._all[0];
      t.querySelector(".tpx-n").textContent = none ? "See earlier news" : day ? "" : t._all[1];
    });
    $("a[data-k]", rail).forEach(function (a) {
      var s = secs.find(function (x) { return x.dataset.k === a.dataset.k; });
      a.setAttribute("href", hashOf(a.dataset.k, true)); a.querySelector("b").textContent = rowsOf(s, m).length;
    });
    secs.forEach(function (s) {
      var n = nextOf(s), a = s.querySelector(".tpx-next");
      s.classList.toggle("none", day && !s._new);
      a.setAttribute("href", hashOf(n.dataset.k, true)); a.querySelector("strong").textContent = n.querySelector("h2").textContent;
      s.querySelector(".tpx-play").setAttribute("href", hashOf(s.dataset.k));
      fill(s);
    });
  }
  // the next topic that has something to read
  function nextOf(s) {
    for (var i = 1, n; i <= secs.length; i++) { n = secs[(secs.indexOf(s) + i) % secs.length]; if (mode !== "today" || n._new) return n; }
  }
  when.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.dataset.m === mode) return;
    setMode(b.dataset.m);
    var s = main.querySelector(".tpx-sec.on");
    if (s) { history.replaceState(null, "", hashOf(s.dataset.k, true)); paintRead(); }
  });

  // the same read ticks as the daily edition
  var ticks = {};
  var ticksOf = function (d) { if (!ticks[d]) { try { ticks[d] = JSON.parse(localStorage.getItem("np-read-" + d) || "{}"); } catch (e) { ticks[d] = {}; } } return ticks[d]; };
  function paintRead() {
    ticks = {};
    $(".tpx-row").forEach(function (r) { r.classList.toggle("read", !!ticksOf(r.dataset.ed)[r.dataset.rid]); });
    secs.forEach(function (s) {
      var all = rowsOf(s, mode), n = all.length, c = all.filter(function (r) { return r.classList.contains("read"); }).length;
      s.querySelector(".tpx-prog span").textContent = items(n) + (mode === "today" ? " " + (fresh ? "from today" : "from " + newDay) : "") + (c ? ", " + c + " read" : "");
      s.style.setProperty("--p", s.classList.contains("on") && n ? c / n : 0);
    });
  }
  function setRead(r) {
    var o = ticksOf(r.dataset.ed); o[r.dataset.rid] = 1;
    try { localStorage.setItem("np-read-" + r.dataset.ed, JSON.stringify(o)); } catch (e) {}
  }
  main.addEventListener("click", function (e) { var r = e.target.closest(".tpx-row"); if (r) setRead(r); });
  addEventListener("pageshow", function (e) { if (e.persisted) paintRead(); });

  // long topics open ten at a time
  function fill(s) {
    var rows = rowsOf(s, mode), n = rows.length <= STEP + 2 ? rows.length : s._n || STEP, left = rows.length - n;
    $(".tpx-row", s).forEach(function (r) { var i = rows.indexOf(r); r.hidden = i < 0 || i >= n; });
    $(".tpx-day", s).forEach(function (d) { d.hidden = !d.querySelector(".tpx-row:not([hidden])"); });
    s._more.hidden = left <= 0; s._more.textContent = "Show " + Math.min(STEP, left) + " more";
  }
  secs.forEach(function (s) {
    var b = s._more = document.createElement("button"); b.type = "button"; b.className = "btn tpx-more";
    s.insertBefore(b, s.querySelector(".tpx-next"));
    b.addEventListener("click", function () { var n = s._n || STEP; s._n = n + STEP; fill(s); rowsOf(s, mode)[n].focus({ preventScroll: true }); });
  });

  function place(a) {
    mark.style.width = a.offsetWidth + "px"; mark.style.height = a.offsetHeight + "px";
    mark.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
  }
  function open(first) {
    // #breach and #breach/today are cards, #breach/all and #breach/today/all are lists
    var h = location.hash.slice(1).split("/"), k = h[0], day = h[1] === "today", list = h[h.length - 1] === "all";
    if (day || list) setMode(day ? "today" : "all");
    var s = list && secs.find(function (x) { return x.dataset.k === k; });
    main.classList.toggle("open", !!s);
    secs.forEach(function (x) { x.classList.toggle("on", x === s); });
    $("a[data-k]", rail).forEach(function (a) {
      if (s && a.dataset.k === k) {
        a.setAttribute("aria-current", "true"); place(a);
        if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2, behavior: first ? "auto" : "smooth" });
      } else a.removeAttribute("aria-current");
    });
    var d = !s && secs.find(function (x) { return x.dataset.k === k; });
    if (d) deck(d, day && d._new ? "today" : "all"); else closeDeck();
    document.title = (s || d ? (s || d).querySelector("h2").textContent : "Browse the news by topic") + " · newsploit";
    void main.offsetWidth; paintRead();
    if (s) scrollTo(0, 0);
    if (!first && s) s.querySelector("h2").focus({ preventScroll: true });
  }
  main.addEventListener("click", function (e) {
    if (!e.target.closest(".tpx-back")) return;
    e.preventDefault(); history.pushState(null, "", location.pathname); open(false);
  });
  addEventListener("hashchange", function () { if (ov) opened = false; if (q.value) { q.value = ""; search(); } open(false); });
  addEventListener("popstate", function () { if (!location.hash) open(false); });
  addEventListener("resize", function () { var a = rail.querySelector("[aria-current]"); if (a) place(a); });

  // ---- a topic as a short set of cards: guess, swipe, finish
  var ov = null, opened = false; // opened: came here from the covers, so closing can simply go back
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var snd = function (k) { if (window.npSound) window.npSound(k); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.2,.8,.2,1)";
  $(".tpx-tile").forEach(function (t) {
    if (window.npIcon) t.insertAdjacentHTML("beforeend", window.npIcon(t.dataset.ic, "tpx-ic"));
    t.addEventListener("click", function () { opened = true; });
  });

  // three answers get a new order for each question, always the same one for that question
  function askOf(r) {
    if (!r.dataset.ask) return null;
    var a = JSON.parse(r.dataset.ask), n = a.o.length, by = 0;
    if (n > 2) for (var i = 0; i < a.q.length; i++) by = (by + a.q.charCodeAt(i)) % n;
    return { q: a.q, why: a.why, o: a.o.map(function (_, i) { return a.o[(i + by) % n]; }), a: (a.a - by + n) % n };
  }
  function closeDeck() {
    if (!ov) return;
    removeEventListener("keydown", ov.keys); ov.remove(); ov = null;
    document.documentElement.classList.remove("mb-lock");
  }
  function leave() {
    if (opened) { opened = false; history.back(); return; }
    history.replaceState(null, "", location.pathname); open(true);
    var t = main.querySelector(".tpx-tile"); if (t) t.focus({ preventScroll: true });
  }
  function deck(sec, set) {
    closeDeck();
    var key = "np-deck-" + set + "-" + sec.dataset.k, today = set === "today", name = sec.querySelector("h2").textContent;
    var tone = $(".tpx-tile").find(function (t) { return t._s === sec; }), pale = tone.classList.contains("none");
    tone.classList.remove("none");
    tone = getComputedStyle(tone); tone = "--tb:" + tone.getPropertyValue("--tb") + ";--tf:" + tone.getPropertyValue("--tf");
    if (pale) $(".tpx-tile").find(function (t) { return t._s === sec; }).classList.add("none");
    var cards = $('.tpx-row[data-in~="' + set + '"]', sec), total = rowsOf(sec, set).length;
    var next = nextOf(sec), k = 0, said = {};
    try { var was = JSON.parse(sessionStorage.getItem(key)); if (was) { k = Math.min(was.k, cards.length - 1); said = was.said; } sessionStorage.removeItem(key); } catch (e) {}
    ov = document.createElement("div");
    ov.className = "mb-ov story dk"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", name);
    ov.innerHTML = '<div class="mb-sheet"><button type="button" class="mb-x" aria-label="Close">✕</button><div class="dk-top"><div class="bs-bars">' +
      cards.map(function () { return "<i><i></i></i>"; }).join("") + '</div><b>' + esc(name) + ": " + (today ? (fresh ? "today's news" : "news from " + esc(newDay)) : "newest news") + '</b></div><div class="dk-stage"></div></div>';
    document.body.append(ov); document.documentElement.classList.add("mb-lock");
    var me = ov, stage = ov.querySelector(".dk-stage"), card = null;
    requestAnimationFrame(function () { me.classList.add("on"); });

    function options(a, i) {
      var p = said[i], done = p != null;
      return '<div class="dk-o">' + a.o.map(function (o, j) {
        return '<button type="button" class="bs-opt ' + (!done ? "" : j === a.a ? "ok" : j === p ? "no" : "dim") + '" data-j="' + j + '"' + (done ? " disabled" : "") + ">" + esc(o) + "</button>";
      }).join("") + "</div>";
    }
    function html(i) {
      if (i >= cards.length) {
        return '<div class="dk-c end" style="' + esc(tone) + '"><p class="dk-k">Done, ' + (cards.length === 1 ? "1 card" : "all " + cards.length + " cards") + '</p><h3>' + (today ? "That's the news in " + esc(name) + " " + esc(fresh ? "today" : WORD) : "That's the newest in " + esc(name)) + '.</h3>' +
          '<div class="dk-a"><a class="btn dk-w" href="' + hashOf(next.dataset.k) + '">Next: ' + esc(next.querySelector("h2").textContent) + '</a>' +
          (total > cards.length ? '<a class="btn dk-l" href="#' + sec.dataset.k + (today ? "/today" : "") + '/all">See all ' + total + (today && fresh ? " from today" : "") + ' as a list</a>' : "") +
          (today && $(".tpx-row", sec).length > total ? '<a class="btn dk-l" href="#' + sec.dataset.k + '/all">See earlier news too</a>' : "") +
          '<button type="button" class="btn dk-l dk-pick">Pick another topic</button></div></div>';
      }
      var r = cards[i], a = askOf(r), guess = r.dataset.card === "guess", done = said[i] != null;
      if (guess && !done) return '<div class="dk-c ask" style="' + esc(tone) + '"><p class="dk-k">Guess first</p><h3>' + esc(a.q) + "</h3>" + options(a, i) + "</div>";
      var t = r.querySelector("strong").textContent;
      var note = !a || !done ? "" : guess
        ? '<p class="dk-say"><b>' + (said[i] === a.a ? "You got it." : "It was this one:") + "</b> " + esc(a.o[a.a]) + "</p>"
        : '<p class="bs-why"><b>' + (said[i] === a.a ? "Good call." : "The better choice is the other one.") + "</b> " + esc(a.why || "") + "</p>";
      return '<div class="dk-c"><div class="bs-cover">' + (window.npCover ? window.npCover(t, r.dataset.s, { lead: true }) : "") + "</div>" + (guess ? note : "") +
        "<h3>" + esc(t) + '</h3><p class="bs-simple">' + esc(r.querySelector(".tpx-p").textContent) + "</p>" +
        (a && !guess ? '<div class="bs-q"><p class="bs-qk">What would you do?</p><p class="bs-qq">' + esc(a.q) + "</p>" + options(a, i) + note + "</div>" : "") +
        '<p class="dk-by">' + esc(r.querySelector(".tpx-by").firstChild.textContent) + ", " + (fresh && r.dataset.ed === NEW ? "today, " : "") + esc(r.dataset.day) + '</p>' +
        '<div class="dk-n"><a class="btn dk-full" href="' + esc(r.getAttribute("href")) + '">Read the full news</a><button type="button" class="btn pri dk-next">' + (i === cards.length - 1 ? "Finish" : "Next") + "</button></div></div>";
    }
    function show(way) {
      stage.innerHTML = (k < cards.length ? '<i class="dk-under"></i>' : "") + html(k);
      card = stage.querySelector(".dk-c"); stage.scrollTop = 0;
      $(".bs-bars>i", me).forEach(function (b, i) { b.className = i < k ? "done" : i === k ? "on" : ""; });
      if (still || !card.animate) return;
      if (way > 0) card.animate([{ transform: "translateY(10px) scale(.95)", opacity: .4 }, { transform: "none", opacity: 1 }], { duration: 320, easing: EASE });
      if (way < 0) card.animate([{ transform: "translateX(-105%) rotate(-5deg)" }, { transform: "none" }], { duration: 340, easing: EASE });
      if (way === 0) { // the answer: the cover opens up and its big fact rises in
        var c = card.querySelector(".bs-cover"), big = card.querySelector(".cov-b");
        if (c) c.animate([{ clipPath: "inset(0 0 100% 0 round 12px)" }, { clipPath: "inset(0 0 0 0 round 12px)" }], { duration: 420, easing: EASE });
        if (big) big.animate([{ transform: "translateY(110%)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 160, easing: EASE, fill: "backwards" });
      }
    }
    function go(way, from) {
      if (way > 0 && k >= cards.length) return;
      if (way < 0 && k === 0) { settle(from || 0); return; }
      snd("swipe");
      if (way > 0 && (cards[k].dataset.card !== "guess" || said[k] != null)) { setRead(cards[k]); paintRead(); }
      var old = card; k += way;
      if (way > 0 && !still && old.animate) { // the card flies off, the next one comes up from underneath
        var top = stage.scrollTop; show(way);
        old.classList.add("fly"); old.style.top = -top + "px"; stage.append(old);
        old.animate([{ transform: "translateX(" + (from || 0) + "px) rotate(" + (from || 0) / 30 + "deg)" }, { transform: "translateX(-115%) rotate(-9deg)" }], { duration: 300, easing: "cubic-bezier(.4,0,.7,.6)" }).onfinish = function () { old.remove(); };
      } else show(way);
    }
    function settle(from) {
      card.style.transform = "";
      if (!still && from) card.animate([{ transform: "translateX(" + from + "px) rotate(" + from / 30 + "deg)" }, { transform: "none" }], { duration: 260, easing: EASE });
    }

    stage.addEventListener("click", function (e) {
      var b = e.target.closest("button,a"); if (!b || moved) return;
      if (b.classList.contains("bs-opt")) {
        var a = askOf(cards[k]), guess = cards[k].dataset.card === "guess"; said[k] = +b.dataset.j; snd(said[k] === a.a ? "ding" : "click");
        var y = stage.scrollTop; show(guess ? 0 : null);
        if (!guess) { stage.scrollTop = y; card.querySelector(".bs-why").scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }); }
        card.querySelector(".dk-next").focus({ preventScroll: true });
      } else if (b.classList.contains("dk-next")) go(1);
      else if (b.classList.contains("dk-pick")) leave();
      else if (b.classList.contains("dk-full")) { setRead(cards[k]); try { sessionStorage.setItem(key, JSON.stringify({ k: k, said: said })); } catch (x) {} }
    });
    me.addEventListener("click", function (e) { if (e.target === me || e.target.closest(".mb-x")) leave(); });

    // the card follows the finger, then flies off or springs back
    var x0 = null, y0 = 0, dx = 0, moved = false, side = false;
    stage.addEventListener("pointerdown", function (e) { moved = false; if (e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; side = false; });
    stage.addEventListener("pointermove", function (e) {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!side) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
        side = moved = true; try { stage.setPointerCapture(e.pointerId); } catch (x) {}
      }
      if ((dx > 0 && k === 0) || (dx < 0 && k >= cards.length)) dx *= .25; // nothing that way: it resists
      card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 30 + "deg)";
    });
    var up = function (e) {
      if (x0 == null) return; x0 = null;
      if (!side) return;
      var d = dx; card.style.transform = "";
      if (e.type === "pointerup" && d < -70 && k < cards.length) go(1, d); else if (e.type === "pointerup" && d > 70 && k > 0) go(-1); else settle(d);
      setTimeout(function () { moved = false; }, 0);
    };
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
    ov.keys = function (e) {
      if (e.key === "Escape") leave(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") { // keep the focus inside the cards
        var f = $("button:not([disabled]),a[href]", me), at = f.indexOf(document.activeElement);
        if (e.shiftKey ? at <= 0 : at === f.length - 1 || at < 0) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
    };
    addEventListener("keydown", ov.keys);
    show(null); me.querySelector(".mb-x").focus({ preventScroll: true });
  }

  // search every topic at once
  function search() {
    var t = q.value.trim().toLowerCase(), box = found.querySelector("div");
    main.classList.toggle("find", !!t); found.hidden = !t;
    if (!t) return;
    var hits = $(".tpx-sec .tpx-row").filter(function (r) { return r.querySelector(".tpx-tx").textContent.toLowerCase().indexOf(t) >= 0; });
    found.querySelector("h2").textContent = hits.length ? hits.length + (hits.length === 1 ? " news item" : " news items") + " for \u201c" + q.value.trim() + "\u201d" : "No news matches \u201c" + q.value.trim() + "\u201d. Try a company name or a shorter word.";
    box.replaceChildren.apply(box, hits.slice(0, 40).map(function (r) { var c = r.cloneNode(true), v = c.querySelector(".tpx-cv"); c.hidden = false; c.classList.remove("lead"); if (v) v.remove(); c.querySelector(".tpx-by").firstChild.textContent += ", " + r.dataset.day; return c; }));
  }
  q.addEventListener("input", search);
  setMode(mode);
  open(true);
})();
