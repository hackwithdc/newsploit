/* newsploit "News about your apps": readers pick the apps they use and see the news tagged with them.
   The choice is kept only in this browser (localStorage np-apps). Tags come from edition.json; see EDITION_GUIDE.md. */
(function () {
  "use strict";
  var E = window.npEdition, box = document.getElementById("your-apps");
  var A = E && E.D.appnews;
  if (!A || !box) return;
  var KEY = "np-apps", LIMIT = 3, names = {}, picks = [], all = false, editing;
  A.list.forEach(function (a) { names[a.id] = a.name; });
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  try { picks = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  picks = Array.isArray(picks) ? picks.filter(function (id) { return names[id]; }) : [];
  editing = !picks.length;

  var join = function (l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " or " + l[l.length - 1]; };
  var since = new Date(A.since + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" });

  box.innerHTML = '<div class="hd"><h3>News about your apps</h3><button type="button" class="ya-edit"></button></div>' +
    '<div class="ya-pick"><p>Tap the apps you use. Your choice stays in this browser.</p><div class="ya-chips">' +
    A.list.map(function (a) { return '<button type="button" class="chipf" data-app="' + a.id + '">' + esc(a.name) + "</button>"; }).join("") +
    '</div></div><div class="ya-out" aria-live="polite"></div>';
  var edit = box.querySelector(".ya-edit"), pick = box.querySelector(".ya-pick"), out = box.querySelector(".ya-out");

  function card(x) {
    var now = x.date === E.D.date, id = x.sid + "-" + x.ix;
    var link = now ? 'href="#' + x.sid + '" data-go="' + id + '" data-rid="' + id + '"'
                   : 'href="' + E.ROOT + "editions/" + x.date + "/n/" + id + '/"';
    return '<li><a class="ya-it' + (now && window.npRead && window.npRead.has(id) ? " read" : "") + '" ' + link + '><em>' +
      esc(x.apps.map(function (a) { return names[a]; }).join(", ")) + " · " + esc(x.d) + "</em><strong>" + esc(x.t) +
      '</strong><span class="ya-s">' + esc(x.simple) + '</span><span class="ya-do"><b>If you use it:</b> ' + esc(x.do) +
      '</span><span class="ya-src">' + esc(x.src) + "</span></a></li>";
  }

  function paint() {
    pick.hidden = !editing;
    edit.hidden = !picks.length;
    edit.textContent = editing ? "Done" : "Change apps";
    box.querySelectorAll(".chipf").forEach(function (b) { b.setAttribute("aria-pressed", picks.indexOf(b.dataset.app) >= 0); });
    if (!picks.length) { out.innerHTML = ""; return; }
    var L = A.news.filter(function (x) { return x.apps.some(function (a) { return picks.indexOf(a) >= 0; }); });
    var quiet = picks.filter(function (id) { return !L.some(function (x) { return x.apps.indexOf(id) >= 0; }); });
    out.innerHTML = (L.length ? '<ul class="ya-l">' + L.slice(0, all ? L.length : LIMIT).map(card).join("") + "</ul>" : "") +
      (quiet.length ? '<p class="ya-none">No news about ' + esc(join(quiet.map(function (id) { return names[id]; }))) + " in newsploit since " + since + ".</p>" : "") +
      (L.length > LIMIT && !all ? '<button type="button" class="btn ya-all">Show all ' + L.length + "</button>" : "");
  }

  box.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.app) {
      var at = picks.indexOf(b.dataset.app);
      if (at < 0) picks.push(b.dataset.app); else picks.splice(at, 1);
      try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch (err) {}
      if (!picks.length) editing = true;
      all = false;
    } else if (b === edit) editing = !editing;
    else if (b.classList.contains("ya-all")) all = true;
    paint();
  });
  paint();
})();
