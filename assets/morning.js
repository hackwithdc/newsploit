/* newsploit morning briefing: greeting, today's progress and streak, a guided one-at-a-time briefing, and a daily quiz. */
(function () {
  "use strict";
  var E = window.npEdition, box = document.getElementById("morning");
  if (!E || !box || !window.npRead) return;
  var D = E.D, F = D.front, real = E.real;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var I = function (n) { return window.npIcon ? window.npIcon(n) : ""; };
  var snd = function (k) { if (window.npSound) window.npSound(k); };
  var rid = function (x) { return x.sid + "-" + x.ix; };
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---- the briefing list: lead first, then today's must-know news, one per source where possible
  var top = E.pickTop(8);
  if (top.length < 6) real.forEach(function (x) { if (top.length < 8 && top.indexOf(x) < 0 && (E.pri(x) || [])[0] === "must") top.push(x); });
  var leadRefs = (F.todo || []).reduce(function (a, t) { return a.concat(t[2] || []); }, []);
  var mins = Math.max(5, Math.round(top.reduce(function (n, x) { return n + ((x.simple || x.sum).split(/\s+/).length + (x.grc || "").split(/\s+/).length); }, 120) / 200) + 2);

  // ---- streak: consecutive days with at least one news marked read
  function streak() {
    var days = LS.get("np-days", []), set = {}, n = 0, d = new Date();
    days.forEach(function (x) { set[x] = 1; });
    var key = function (dt) { return dt.toLocaleDateString("en-CA"); };
    if (!set[key(d)]) d.setDate(d.getDate() - 1);
    while (set[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---- quiz questions from today's terms
  function seeded(seed) { var s = 0; for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function quizQs() {
    var pool = [], seen = {};
    real.forEach(function (x) { (x.terms || []).forEach(function (t) { var k = t[0].toLowerCase(); if (!seen[k] && t[1] && t[1].length < 170) { seen[k] = 1; pool.push({ t: t[0], d: t[1], x: x }); } }); });
    (E.G || []).forEach(function (t) { var k = t[0].toLowerCase(); if (!seen[k] && t[1].length < 170) { seen[k] = 1; pool.push({ t: t[0], d: t[1] }); } });
    var rnd = seeded(D.date), sh = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), z = a[i]; a[i] = a[j]; a[j] = z; } return a; };
    var picked = sh(pool.filter(function (p) { return p.x; })).slice(0, 5);
    if (picked.length < 5) picked = picked.concat(sh(pool.filter(function (p) { return !p.x; })).slice(0, 5 - picked.length));
    return picked.map(function (q) {
      var wrong = sh(pool.filter(function (p) { return p !== q; })).slice(0, 3).map(function (p) { return p.d; });
      var opts = sh([q.d].concat(wrong));
      return { term: q.t, right: opts.indexOf(q.d), opts: opts, x: q.x };
    });
  }

  // ---- the card on Home
  function hello() { var h = new Date().getHours(); return h < 12 ? ["cup", "Good morning"] : h < 17 ? ["sun", "Good afternoon"] : ["moon", "Good evening"]; }
  function paint() {
    var g = hello(), total = real.length, done = real.filter(function (x) { return npRead.has(rid(x)); }).length;
    var must = real.filter(function (x) { return (E.pri(x) || [])[0] === "must" && !(E.isRep && E.isRep(x)); }), mdone = must.filter(function (x) { return npRead.has(rid(x)); }).length;
    var bdone = top.filter(function (x) { return npRead.has(rid(x)); }).length, st = streak(), q = LS.get("np-quiz-" + D.date, null);
    var pct = total ? Math.round(done / total * 100) : 0;
    box.innerHTML =
      '<div class="mb-in"><div class="mb-l">' +
      '<p class="mb-hi"><span class="mb-cup">' + I(g[0]) + '</span>' + g[1] + '</p>' +
      '<h2>Your cyber news for ' + esc(D.day.replace(/ \d{4}$/, "")) + '</h2>' +
      '<p class="mb-sub">Grab a coffee. Today there are <b>' + real.filter(function (x) { return !(E.isRep && E.isRep(x)); }).length + ' new news items</b> from ' + E.S.length + ' sources, and <b>' + must.length + ' are must-know</b>. ' +
      'Your briefing covers the ' + top.length + ' that matter most, in simple words, in about <b>' + mins + ' minutes</b>.</p>' +
      '<div class="mb-btns"><button type="button" class="btn pri mb-start">' + (bdone && bdone < top.length ? "Continue my briefing (" + bdone + "/" + top.length + ")" : bdone >= top.length ? "Go through the briefing again" : "Start my morning briefing") + '</button>' +
      '<button type="button" class="btn mb-quiz">' + I("quiz") + ' ' + (q ? "Quiz: " + q.score + "/" + q.of + " · try again" : "1-minute quiz") + '</button></div></div>' +
      '<div class="mb-r">' +
      '<div class="mb-ring" style="--p:' + pct + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" style="stroke-dasharray:' + pct + ' 100"/></svg><div><b>' + done + '</b><small>of ' + total + ' read</small></div></div>' +
      '<ul class="mb-stats">' +
      '<li><span>' + I("flame") + '</span><b>' + st + '-day</b> reading streak</li>' +
      '<li><span>' + I("alert") + '</span><b>' + mdone + '/' + must.length + '</b> must-know read</li>' +
      '<li><span>' + I("cup") + '</span><b>' + bdone + '/' + top.length + '</b> briefing done</li>' +
      '</ul></div></div>';
  }
  paint();
  addEventListener("np-read", paint);

  // ---- overlay shell
  var ov = null, keyH = null;
  function openOv(cls) {
    closeOv();
    ov = document.createElement("div"); ov.className = "mb-ov " + cls; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="mb-sheet"><button type="button" class="mb-x" aria-label="Close">✕</button><div class="mb-body"></div></div>';
    document.body.appendChild(ov); document.documentElement.classList.add("mb-lock");
    ov.addEventListener("click", function (e) { if (e.target === ov || e.target.closest(".mb-x")) closeOv(); });
    requestAnimationFrame(function () { ov.classList.add("on"); });
    return ov.querySelector(".mb-body");
  }
  function closeOv() { if (ov) { ov.remove(); ov = null; } document.documentElement.classList.remove("mb-lock"); if (keyH) { removeEventListener("keydown", keyH); keyH = null; } }
  function goRead(x) {
    closeOv(); location.hash = x.sid;
    setTimeout(function () { var d = window.newsploitDecks && window.newsploitDecks[x.sid]; if (d) d.set(x.ix); }, 60);
  }

  // ---- guided briefing
  function briefing() {
    var body = openOv("brief"), cards = [{ lead: 1 }].concat(top), k = 0;
    var start = top.findIndex(function (x) { return !npRead.has(rid(x)); });
    if (start > 0) k = start + 1;
    function dots() { return '<div class="mb-dots">' + cards.map(function (c, i) { var r = !c.lead && npRead.has(rid(c)); return '<i class="' + (i === k ? "on " : "") + (r ? "rd" : "") + '"></i>'; }).join("") + '<i class="' + (k === cards.length ? "on" : "") + '"></i></div>'; }
    function show(dir) {
      snd("swipe");
      var html;
      if (k >= cards.length) {
        var bd = top.filter(function (x) { return npRead.has(rid(x)); }).length;
        html = '<div class="mb-card end"><div class="mb-big">' + I("check") + '</div><h3>That\'s your briefing</h3>' +
          '<p>You covered <b>' + bd + ' of ' + top.length + '</b> of today\'s most important news. Reading streak: <b>' + streak() + ' day' + (streak() === 1 ? "" : "s") + '</b>.</p>' +
          '<p class="mb-note">Still have your coffee? Test yourself, or explore the rest of today\'s news by country.</p>' +
          '<div class="mb-acts"><button type="button" class="btn pri mb-toquiz">Take the 1-minute quiz</button><button type="button" class="btn mb-tomap">Read by country</button><button type="button" class="btn mb-again">Start over</button></div></div>';
      } else if (cards[k].lead) {
        html = '<div class="mb-card mb-lead"><p class="mb-k">' + esc(F.kicker || "Lead news") + '</p><h3>' + esc(F.headline) + '</h3>' +
          '<div class="simple"><b>In simple words</b><p>' + esc(F.simple || F.dek) + '</p></div>' +
          ((F.todo || []).length ? '<div class="mb-why"><b>What people are doing about it today</b><ul>' + F.todo.map(function (t) { return '<li>' + esc(t[0]) + '</li>'; }).join("") + '</ul></div>' : "") +
          '<div class="mb-acts"><button type="button" class="btn pri mb-next">Got it · next →</button></div></div>';
      } else {
        var x = cards[k], p = E.pri(x), r = npRead.has(rid(x)), m = E.META[x.sid] || {};
        html = '<div class="mb-card" style="--c:' + (m.color || "var(--hot)") + '"><p class="mb-k"><span class="mb-src">' + esc(E.sname(x.sid)) + '</span> · ' + esc(x.d) + (p ? ' · <em class="tg ' + p[0] + '">' + p[1] + '</em>' : "") + '</p>' +
          '<h3>' + esc(x.t) + '</h3>' +
          '<div class="simple"><b>In simple words</b><p>' + esc(x.simple || x.sum) + '</p></div>' +
          (x.grc ? '<div class="mb-why"><b>The lesson for security teams</b><p>' + esc(x.grc) + '</p></div>' : "") +
          '<div class="mb-acts"><button type="button" class="btn pri mb-got">' + (r ? "✓ Read · next →" : "✓ Got it · next →") + '</button><button type="button" class="btn mb-more">Read the full news</button><button type="button" class="btn ghost mb-skip">Skip</button></div></div>';
      }
      body.innerHTML = '<div class="mb-top"><span>' + (k < cards.length ? "Morning briefing · " + (k + 1) + " of " + cards.length : "Briefing complete") + '</span>' + dots() + '</div>' +
        '<div class="mb-stage ' + (dir < 0 ? "back" : "fwd") + '">' + html + '</div>' +
        '<div class="mb-nav"><button type="button" class="mb-prev" ' + (k === 0 ? "disabled" : "") + '>← Back</button><span class="mb-keys">Keys: → next · ← back · Esc close</span></div>';
      if (window.npWho) body.querySelectorAll(".simple p,.mb-why p").forEach(window.npWho);
      var sh = body.closest(".mb-sheet"); if (sh) sh.scrollTop = 0;
    }
    function next() { k = Math.min(cards.length, k + 1); show(1); }
    function prev() { if (k > 0) { k--; show(-1); } }
    body.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("mb-got")) { if (!npRead.has(rid(cards[k]))) { npRead.set(rid(cards[k]), 1); snd("ding"); } next(); }
      else if (b.classList.contains("mb-next") || b.classList.contains("mb-skip")) next();
      else if (b.classList.contains("mb-prev")) prev();
      else if (b.classList.contains("mb-more")) goRead(cards[k]);
      else if (b.classList.contains("mb-again")) { k = 0; show(-1); }
      else if (b.classList.contains("mb-toquiz")) quiz();
      else if (b.classList.contains("mb-tomap")) { closeOv(); var s = document.getElementById("mapsect"); if (s) s.scrollIntoView({ behavior: "smooth" }); }
    });
    keyH = function (e) { if (e.key === "Escape") closeOv(); else if (e.key === "ArrowRight") { var g = body.querySelector(".mb-got,.mb-next"); if (g) g.click(); else next(); } else if (e.key === "ArrowLeft") prev(); };
    addEventListener("keydown", keyH);
    show(1);
  }

  // ---- quiz
  function quiz() {
    var body = openOv("quiz"), Q = quizQs(), k = 0, score = 0;
    if (!Q.length) { body.innerHTML = "<p>No quiz today.</p>"; return; }
    function show() {
      if (k >= Q.length) {
        LS.set("np-quiz-" + D.date, { score: score, of: Q.length });
        var msg = score === Q.length ? "Perfect score." : score >= Q.length - 1 ? "Great job." : score >= 2 ? "Nice, you're learning fast." : "Good start. Every term you learn today makes tomorrow's news easier.";
        body.innerHTML = '<div class="mb-card end"><div class="mb-big">' + I("quiz") + '</div><h3>You scored ' + score + ' / ' + Q.length + '</h3><p>' + msg + '</p>' +
          '<div class="mb-acts"><button type="button" class="btn pri mb-again">Try again</button><button type="button" class="btn mb-close">Back to the news</button></div></div>';
        snd(score >= Q.length - 1 ? "ding" : "click"); paint(); return;
      }
      var q = Q[k];
      body.innerHTML = '<div class="mb-top"><span>Quick quiz · ' + (k + 1) + ' of ' + Q.length + '</span><span class="mb-score">Score ' + score + '</span></div>' +
        '<div class="mb-stage fwd"><div class="mb-card"><p class="mb-k">What does this mean?</p><h3>“' + esc(q.term) + '”</h3>' +
        '<div class="mb-opts">' + q.opts.map(function (o, i) { return '<button type="button" class="mb-opt" data-i="' + i + '"><span>' + "ABCD"[i] + '</span>' + esc(o) + '</button>'; }).join("") + '</div>' +
        '<div class="mb-fb" hidden></div></div></div>';
    }
    body.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("mb-opt") && !body.querySelector(".mb-opt[disabled]")) {
        var q = Q[k], ok = +b.dataset.i === q.right;
        if (ok) score++;
        body.querySelectorAll(".mb-opt").forEach(function (o) { o.disabled = true; if (+o.dataset.i === q.right) o.classList.add("ok"); else if (o === b) o.classList.add("no"); });
        var fb = body.querySelector(".mb-fb"); fb.hidden = false;
        fb.innerHTML = '<p><b>' + (ok ? "✓ Correct!" : "Not quite.") + '</b>' + (q.x ? ' This term comes from “' + esc(q.x.t) + '”.' : "") + '</p>' +
          '<div class="mb-acts">' + (q.x ? '<button type="button" class="btn mb-src-go">Read that news</button>' : "") + '<button type="button" class="btn pri mb-qnext">' + (k === Q.length - 1 ? "See my score" : "Next question →") + '</button></div>';
        body.querySelector(".mb-score").textContent = "Score " + score;
        snd(ok ? "ding" : "click");
      } else if (b.classList.contains("mb-qnext")) { k++; show(); }
      else if (b.classList.contains("mb-src-go")) goRead(Q[k].x);
      else if (b.classList.contains("mb-again")) { k = 0; score = 0; show(); }
      else if (b.classList.contains("mb-close")) closeOv();
    });
    keyH = function (e) { if (e.key === "Escape") closeOv(); };
    addEventListener("keydown", keyH);
    show();
  }

  box.addEventListener("click", function (e) {
    if (e.target.closest(".mb-start")) briefing();
    else if (e.target.closest(".mb-quiz")) quiz();
  });
})();
