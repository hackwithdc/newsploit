/* newsploit daily briefing: the card on Home, the swipeable briefing of today's top 5, and a daily quiz. */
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

  // ---- the briefing is exactly Home's "Today's top 5", in the same order
  var top = (E.top5 || []).slice(), more = (E.rest || []).length;
  var mins = Math.max(3, Math.round(top.reduce(function (n, x) { return n + (x.simple || x.sum).split(/\s+/).length + (x.quiz ? 60 : 0); }, 0) / 180) + 1);
  try { localStorage.removeItem("np-days"); } catch (e) {}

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
  var shown = 0; // where the progress line was, so it fills from there
  function paint() {
    var done = top.filter(function (x) { return npRead.has(rid(x)); }).length, q = LS.get("np-quiz-" + D.date, null);
    box.innerHTML =
      '<div class="mb-in"><div class="mb-l">' +
      '<p class="mb-hi">Today\'s briefing · ' + esc(D.day.replace(/ \d{4}$/, "")) + '</p>' +
      '<h2>' + (top.length === 1 ? 'The news item that matters most today, in about ' : 'The ' + top.length + ' news items that matter most today, in about ') + mins + (mins === 1 ? ' minute.' : ' minutes.') + '</h2>' +
      '<p class="mb-sub">Read it with your coffee: one news item per card, in simple words, with a quick "what would you do?" on each.</p>' +
      '<div class="mb-btns"><button type="button" class="btn pri mb-start">' + (done && done < top.length ? "Continue the briefing" : done >= top.length ? "Go through it again" : "Start the briefing") + '</button>' +
      '<button type="button" class="btn mb-quiz">' + (q ? "Quiz: " + q.score + " of " + q.of + " · try again" : "Take the 1-minute quiz") + '</button></div></div>' +
      '<div class="mb-kpi"><div class="mb-prog"><span><b>' + done + '</b> of ' + top.length + ' read</span><i class="mb-bar"><i style="width:' + shown + '%"></i></i></div>' +
      '<ol class="mb-list">' + top.map(function (x, i) { return '<li class="' + (npRead.has(rid(x)) ? "rd" : "") + '"><b>' + (i + 1) + '</b><span>' + esc(x.t) + '</span></li>'; }).join("") + '</ol>' +
      (more ? '<a class="mb-more-l" href="#more-news">' + more + ' more news items today if you want them</a>' : "") + '</div></div>';
    shown = top.length ? Math.round(done / top.length * 100) : 0;
    var bar = box.querySelector(".mb-bar > i");
    void bar.offsetWidth; bar.style.width = shown + "%";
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
  function closeOv() { if (window.npWhoClose) window.npWhoClose(); if (ov) { ov.remove(); ov = null; } document.documentElement.classList.remove("mb-lock"); if (keyH) { removeEventListener("keydown", keyH); keyH = null; } }
  function goRead(x) {
    closeOv(); location.hash = x.sid;
    setTimeout(function () { var d = window.newsploitDecks && window.newsploitDecks[x.sid]; if (d) d.set(x.ix); }, 60);
  }

  // ---- the briefing: full-screen cards, one news item each, tap or swipe through
  function briefing() {
    var body = openOv("brief story"), k = 0, picked = {};
    var start = top.findIndex(function (x) { return !npRead.has(rid(x)); });
    if (start > 0) k = start;
    var n = top.length + 1; // the news cards, then the end card
    function bars() {
      return '<div class="bs-bars">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i class="' + (i < k ? "done" : i === k ? "on" : "") + '"></i>'; }).join("") + '</div>';
    }
    function card(x, i) {
      var q = x.quiz, p = picked[rid(x)];
      var quizHTML = q ? '<div class="bs-q"><p class="bs-qk">What would you do?</p><p class="bs-qq">' + esc(q.q) + '</p>' +
        '<div class="bs-opts">' + q.o.map(function (o, j) {
          var cls = p == null ? "" : (j === q.a ? "ok" : j === p ? "no" : "dim");
          return '<button type="button" class="bs-opt ' + cls + '" data-j="' + j + '"' + (p != null ? " disabled" : "") + '>' + esc(o) + '</button>';
        }).join("") + '</div>' +
        (p != null ? '<p class="bs-why"><b>' + (p === q.a ? "Good call." : "The better choice is the other one.") + '</b> ' + esc(q.why) + '</p>' : "") + '</div>' : "";
      return '<article class="bs-card">' +
        '<div class="bs-cover">' + (window.npCover ? window.npCover(x.t, x.sum, { lead: true }) : "") + '</div>' +
        '<p class="bs-src">' + (i + 1) + ' of ' + top.length + ' · ' + esc(E.sname(x.sid)) + ' · ' + esc(x.d) + '</p>' +
        '<h3>' + esc(x.t) + '</h3>' +
        '<p class="bs-simple">' + esc(x.simple || x.sum) + '</p>' + quizHTML +
        '<div class="bs-acts"><button type="button" class="btn pri bs-next">' + (i === top.length - 1 ? "Finish" : "Next") + '</button><button type="button" class="btn bs-full">Read the full news</button></div>' +
        '</article>';
    }
    function endCard() {
      var bd = top.filter(function (x) { return npRead.has(rid(x)); }).length;
      return '<article class="bs-card bs-end"><p class="bs-src">Briefing done</p><h3>You read today\'s ' + bd + ' most important news items.</h3>' +
        '<p class="bs-simple">Share it to your Story, so your friends see what happened in cyber security today. The picture lists the news, not your answers.</p>' +
        '<div class="bs-shot"><canvas width="1080" height="1920" aria-label="Picture to share"></canvas></div>' +
        '<div class="bs-acts"><button type="button" class="btn pri bs-share">Share picture</button><button type="button" class="btn bs-toquiz">Take the 1-minute quiz</button><button type="button" class="btn bs-done">Back to the news</button></div></article>';
    }
    function show(dir) {
      if (dir) snd("swipe");
      if (window.npWhoClose) window.npWhoClose();
      body.innerHTML = '<div class="bs-top">' + bars() + '<span class="bs-hint">Tap the sides or swipe · Esc closes</span></div>' +
        '<div class="bs-stage ' + (dir < 0 ? "back" : dir > 0 ? "fwd" : "") + '">' + (k < top.length ? card(top[k], k) : endCard()) + '</div>';
      if (k >= top.length) drawShare(body.querySelector("canvas"));
      if (window.npWho) body.querySelectorAll(".bs-simple").forEach(window.npWho);
      var sh = body.closest(".mb-sheet"); if (sh) sh.scrollTop = 0;
    }
    function markAndNext() { if (k < top.length && !npRead.has(rid(top[k]))) { npRead.set(rid(top[k]), 1); snd("ding"); } next(); }
    function next() { if (k < top.length) { k++; show(1); } }
    function prev() { if (k > 0) { k--; show(-1); } }
    body.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) { if (e.target.closest("a,.bs-q,canvas,.mb-x")) return; var r = body.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width; if (fx > 0.7) markAndNext(); else if (fx < 0.3) prev(); return; }
      if (b.classList.contains("bs-opt")) { var x = top[k]; picked[rid(x)] = +b.dataset.j; snd(+b.dataset.j === x.quiz.a ? "ding" : "click"); show(0); var w = body.querySelector(".bs-why"); if (w) w.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      else if (b.classList.contains("bs-next") ) markAndNext();
      else if (b.classList.contains("bs-full")) { npRead.set(rid(top[k]), 1); goRead(top[k]); }
      else if (b.classList.contains("bs-share")) shareShot(body.querySelector("canvas"), b);
      else if (b.classList.contains("bs-toquiz")) quiz();
      else if (b.classList.contains("bs-done")) closeOv();
    });
    var sx = null;
    body.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    body.addEventListener("touchend", function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) { if (dx < 0) markAndNext(); else prev(); } }, { passive: true });
    keyH = function (e) { if (e.key === "Escape") closeOv(); else if (e.key === "ArrowRight") markAndNext(); else if (e.key === "ArrowLeft") prev(); };
    addEventListener("keydown", keyH);
    show(1);
  }

  // ---- the picture to share: plain, in the reader's theme colours
  function drawShare(cv) {
    if (!cv || !cv.getContext) return;
    var c = cv.getContext("2d"), cs = getComputedStyle(document.documentElement);
    var col = function (v, d) { return (cs.getPropertyValue(v) || d).trim() || d; };
    var bg = col("--bg", "#ffffff"), ink = col("--ink", "#111111"), soft = col("--soft", "#555555"), hot = col("--hot", "#c8102e"), line = col("--line", "#dddddd");
    var serif = "Georgia, 'Source Serif 4', serif", sans = "Inter, system-ui, sans-serif";
    c.fillStyle = bg; c.fillRect(0, 0, 1080, 1920);
    c.fillStyle = hot; c.fillRect(0, 0, 1080, 18);
    c.font = "800 64px " + sans; c.fillStyle = ink; c.fillText("news", 90, 190); var w = c.measureText("news").width; c.fillStyle = hot; c.fillText("ploit", 90 + w, 190);
    c.font = "600 34px " + sans; c.fillStyle = soft; c.fillText(D.day.toUpperCase(), 90, 270);
    c.font = "700 76px " + serif; c.fillStyle = ink;
    var y = wrapText(c, "Today in cyber security, in 5 news items", 90, 400, 900, 92, 3);
    y += 40; c.strokeStyle = line; c.lineWidth = 3; c.beginPath(); c.moveTo(90, y); c.lineTo(990, y); c.stroke(); y += 90;
    top.forEach(function (x, i) {
      c.font = "700 64px " + serif; c.fillStyle = hot; c.fillText(String(i + 1), 90, y + 6);
      c.font = "600 40px " + sans; c.fillStyle = ink; y = wrapText(c, x.t, 170, y, 820, 52, 3) + 56;
    });
    c.font = "600 34px " + sans; c.fillStyle = soft; c.fillText("Explained in simple words, free, every morning", 90, 1760);
    c.fillStyle = hot; c.fillText("hackwithdc.github.io/newsploit", 90, 1820);
  }
  function wrapText(c, text, x, y, maxW, lh, maxLines) {
    var words = String(text).split(/\s+/), line = "", lines = [];
    words.forEach(function (wd) { var t = line ? line + " " + wd : wd; if (c.measureText(t).width > maxW && line) { lines.push(line); line = wd; } else line = t; });
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, "") + "…"; }
    lines.forEach(function (l, i) { c.fillText(l, x, y + i * lh); });
    return y + (lines.length - 1) * lh;
  }
  function shareShot(cv, btn) {
    if (!cv || !cv.toBlob) return;
    cv.toBlob(function (blob) {
      var file = new File([blob], "newsploit-" + D.date + ".png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: "newsploit, " + D.day, text: "Today's cyber news, explained: https://hackwithdc.github.io/newsploit/" }).catch(function () {});
      } else {
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
        btn.textContent = "Picture saved";
      }
    }, "image/png");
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
