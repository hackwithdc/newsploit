/* newsploit hacker theme: header rain, scroll reveal, count-up and typing effects */
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // colour themes
  const THEMES = [
    ["neon", "Cyberpunk neon", "Cyan and magenta on midnight", "#00e5ff", "#ff2bd6"],
    ["synth", "Synthwave", "Hot pink and sunset orange", "#ff5fb0", "#ffa63d"],
    ["amber", "Amber terminal", "Classic phosphor amber", "#ffb000", "#ff7a3d"],
    ["ice", "Ice blue SOC", "Calm blue and teal, red alerts", "#4da3ff", "#2ee6c5"],
    ["matrix", "Matrix green", "The original green terminal", "#00ff88", "#3fd8ff"],
    ["mono", "Black and white", "Plain monochrome, no colour", "#ffffff", "#5a5a5a"]
  ];
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = id => {
    if (!THEMES.some(t => t[0] === id)) id = "neon";
    root.dataset.theme = id;
    try { localStorage.setItem("np-theme", id); } catch (e) {}
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim();
    document.querySelectorAll(".thm").forEach(w => {
      const t = THEMES.find(x => x[0] === id);
      w.querySelector(".nm").textContent = t[1];
      w.querySelector(".sw").innerHTML = `<i style="background:${t[3]}"></i><i style="background:${t[4]}"></i>`;
      w.querySelectorAll("li button").forEach(b => b.setAttribute("aria-checked", b.dataset.t === id));
    });
    window.dispatchEvent(new Event("np-theme"));
  };
  const nav = document.querySelector(".sitenav");
  if (nav) {
    const w = document.createElement("div");
    w.className = "thm";
    w.innerHTML = `<button type="button" aria-haspopup="true" aria-expanded="false" aria-label="Colour theme"><span class="sw"></span><span class="nm"></span></button>
<ul role="menu" aria-label="Colour theme">${THEMES.map(t => `<li><button type="button" role="menuitemradio" data-t="${t[0]}"><span class="sw"><i style="background:${t[3]}"></i><i style="background:${t[4]}"></i></span><span>${t[1]}<small>${t[2]}</small></span></button></li>`).join("")}</ul>`;
    nav.insertBefore(w, nav.querySelector(".cta"));
    const tg = w.querySelector(":scope>button");
    const set = o => { w.classList.toggle("open", o); tg.setAttribute("aria-expanded", o); };
    tg.addEventListener("click", e => { e.stopPropagation(); set(!w.classList.contains("open")); });
    w.querySelectorAll("li button").forEach(b => b.addEventListener("click", () => { applyTheme(b.dataset.t); set(false); tg.focus(); }));
    document.addEventListener("click", e => { if (!w.contains(e.target)) set(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }
  applyTheme(root.dataset.theme);

  document.querySelectorAll(".yr").forEach(e => { e.textContent = new Date().getFullYear(); });

  // matrix-style rain behind the masthead
  const mast = document.querySelector("header.mast");
  if (mast && !still) {
    const c = document.createElement("canvas");
    c.id = "rain"; c.setAttribute("aria-hidden", "true");
    mast.prepend(c);
    const x = c.getContext("2d"), glyphs = "01アイウエオカキクケコサシスセソ<>/{}[]#$%&*+=ABCDEF0123456789";
    let cols = [], fs = 14, w = 0, h = 0, last = 0, ca = "#00e5ff", cb = "#ff2bd6", bg = "4,8,6";
    const tint = () => { const s = getComputedStyle(document.documentElement); ca = s.getPropertyValue("--hot").trim(); cb = s.getPropertyValue("--blue").trim();
      const m = s.getPropertyValue("--bg").trim().match(/\w\w/g); if (m) bg = m.map(v => parseInt(v, 16)).join(","); x.clearRect(0, 0, w, h); };
    addEventListener("np-theme", tint);
    const size = () => {
      const r = devicePixelRatio || 1;
      w = mast.clientWidth; h = mast.clientHeight;
      c.width = w * r; c.height = h * r; x.setTransform(r, 0, 0, r, 0, 0);
      cols = Array.from({ length: Math.ceil(w / fs) }, () => Math.random() * -h / fs);
    };
    size(); tint(); addEventListener("resize", size);
    const tick = t => {
      requestAnimationFrame(tick);
      if (t - last < 60 || document.hidden) return; last = t;
      x.fillStyle = `rgba(${bg},.18)`; x.fillRect(0, 0, w, h);
      x.font = `${fs}px "JetBrains Mono", monospace`;
      cols.forEach((y, i) => {
        x.fillStyle = Math.random() > .9 ? cb : ca;
        x.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * fs, y * fs);
        cols[i] = y * fs > h && Math.random() > .95 ? 0 : y + 1;
      });
    };
    requestAnimationFrame(tick);
  }


  // ---- sounds (off unless the reader turns them on) ----
  let AC = null, soundOn = false;
  try { soundOn = localStorage.getItem("np-sound") === "on"; } catch (e) {}
  const tone = (f1, f2, dur, type, vol, delay = 0) => {
    const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  };
  const SFX = {
    tick: () => tone(1800, 1400, .03, "square", .015),
    click: () => tone(900, 600, .06, "triangle", .05),
    swipe: () => tone(500, 1100, .12, "sine", .04),
    flip: () => { tone(300, 900, .09, "sawtooth", .025); tone(900, 1300, .08, "sine", .03, .07); },
    ding: () => { tone(880, 880, .12, "sine", .05); tone(1320, 1320, .18, "sine", .04, .08); },
    open: () => tone(400, 800, .15, "triangle", .04),
    close: () => tone(800, 400, .12, "triangle", .035)
  };
  let lastTick = 0;
  window.npSound = kind => {
    if (!soundOn || !SFX[kind]) return;
    if (kind === "tick") { const n = performance.now(); if (n - lastTick < 90) return; lastTick = n; }
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); SFX[kind](); } catch (e) {}
  };
  const SPK = on => on
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
  if (nav) {
    const sb = document.createElement("button");
    sb.type = "button"; sb.className = "tool snd";
    const paint = () => { sb.innerHTML = SPK(soundOn); sb.setAttribute("aria-pressed", soundOn); sb.setAttribute("aria-label", soundOn ? "Turn sounds off" : "Turn sounds on"); sb.title = soundOn ? "Sounds on" : "Sounds off"; };
    paint();
    sb.addEventListener("click", () => { soundOn = !soundOn; try { localStorage.setItem("np-sound", soundOn ? "on" : "off"); } catch (e) {} paint(); window.npSound("ding"); });
    nav.insertBefore(sb, nav.querySelector(".thm") || nav.querySelector(".cta"));
  }
  document.addEventListener("click", e => {
    const el = e.target.closest("a,button,summary,input[type=checkbox]");
    if (!el || el.closest(".snd") || el.matches("input")) return;
    if (!el.closest(".deck .ctrl,.flipb,.noteb")) window.npSound("click");
  });
  document.addEventListener("pointerover", e => { if (e.pointerType === "mouse" && e.target.closest(".orb,.card,.ecard,.node,.rk,nav.sec a,.sitenav a")) window.npSound("tick"); });
  addEventListener("np-theme", () => window.npSound("ding"));

  // ---- 3D tilt on cards ----
  if (!still && matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", e => {
      const el = e.target.closest(".card,.ecard,.maker,.bigmark");
      document.querySelectorAll(".tilt").forEach(t => { if (t !== el) { t.style.transform = ""; t.classList.remove("tilt"); } });
      if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.classList.add("tilt");
      el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });
  }

  // ---- private notes, kept only in this browser ----
  const NK = "np-notes";
  const load = () => { try { return JSON.parse(localStorage.getItem(NK) || "[]"); } catch (e) { return []; } };
  const save = l => { try { localStorage.setItem(NK, JSON.stringify(l)); } catch (e) {} };
  const escN = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "nfab"; fab.setAttribute("aria-label", "My private notes");
  const back = document.createElement("div"); back.className = "nback";
  const dr = document.createElement("aside");
  dr.className = "ndraw"; dr.setAttribute("aria-label", "My private notes"); dr.setAttribute("aria-hidden", "true"); dr.inert = true;
  dr.innerHTML = `<header><h2>My notes <button class="x" type="button" aria-label="Close notes">×</button></h2>
<p><b>Private.</b> Your notes are saved only in this browser on this device. They are never sent to newsploit or anyone else, and clearing your browser data deletes them.</p></header>
<form><input name="t" placeholder="Title (optional)" maxlength="140" autocomplete="off"><textarea name="b" placeholder="Write a note: what to patch, what to look up, an idea…" maxlength="5000"></textarea>
<div class="row"><span class="ref"></span><button class="btn pri" type="submit">Save note</button></div></form>
<ul></ul><footer><button class="btn exp" type="button">⤓ Download as text</button><button class="btn clr" type="button">Delete all</button></footer>`;
  document.body.append(fab, back, dr);
  const form = dr.querySelector("form"), list = dr.querySelector("ul"), ref = dr.querySelector(".ref");
  let pending = null;
  const render = () => {
    const l = load();
    fab.innerHTML = `✎ <span class="nl">My notes</span>${l.length ? `<span class="ct">${l.length}</span>` : ""}`;
    list.innerHTML = l.length ? l.slice().reverse().map(n => `<li data-id="${n.id}">${n.t ? `<h3>${escN(n.t)}</h3>` : ""}${n.b ? `<p>${escN(n.b)}</p>` : ""}
<div class="meta"><span>${new Date(n.at).toLocaleString()}${n.link ? ` · <a href="${escN(n.link)}">${escN(n.src || "open")}</a>` : ""}</span><button type="button" class="del">Delete</button></div></li>`).join("")
      : `<li class="empty">No notes yet. Write one above, or press “Add to my notes” on any news card.</li>`;
  };
  const openN = pre => {
    pending = pre || null;
    if (pre) { form.t.value = pre.title || ""; ref.textContent = pre.src ? "Linked to " + pre.src : ""; } else ref.textContent = "";
    dr.classList.add("on"); back.classList.add("on"); dr.inert = false; dr.setAttribute("aria-hidden", "false");
    window.npSound("open"); setTimeout(() => (pre ? form.b : form.t).focus(), 250);
  };
  const closeN = () => { if (!dr.classList.contains("on")) return; dr.classList.remove("on"); back.classList.remove("on"); dr.inert = true; dr.setAttribute("aria-hidden", "true"); window.npSound("close"); fab.focus(); };
  fab.addEventListener("click", () => openN());
  back.addEventListener("click", closeN);
  dr.querySelector(".x").addEventListener("click", closeN);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeN(); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const t = form.t.value.trim(), b = form.b.value.trim();
    if (!t && !b) { form.b.focus(); return; }
    const l = load(); l.push({ id: Date.now().toString(36), t, b, at: Date.now(), link: pending && pending.link, src: pending && pending.src });
    save(l); form.reset(); pending = null; ref.textContent = ""; render(); window.npSound("ding");
  });
  list.addEventListener("click", e => {
    const d = e.target.closest(".del"); if (!d) return;
    const id = d.closest("li").dataset.id; save(load().filter(n => n.id !== id)); render();
  });
  dr.querySelector(".clr").addEventListener("click", () => {
    if (!load().length) return;
    const b = dr.querySelector(".clr");
    if (b.dataset.sure) { save([]); render(); b.textContent = "Delete all"; delete b.dataset.sure; }
    else { b.dataset.sure = 1; b.textContent = "Press again to delete all"; setTimeout(() => { b.textContent = "Delete all"; delete b.dataset.sure; }, 3000); }
  });
  dr.querySelector(".exp").addEventListener("click", () => {
    const txt = load().map(n => `# ${n.t || "Note"}\n${new Date(n.at).toLocaleString()}${n.link ? "\n" + n.link : ""}\n\n${n.b}\n`).join("\n---\n\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt || "No notes yet.\n"], { type: "text/plain" })); a.download = "newsploit-notes.txt"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  addEventListener("storage", e => { if (e.key === NK) render(); });
  render();
  window.npNotes = { open: openN };

  // reveal blocks as they scroll into view
  const sel = ".stats>div,.lead>*,.sect,.card,.orb,.ecard,.part,.node,.lbl,.acc,.maker,.story .ch,.subband .in>*,main.w>*,footer.site .top>*,.ph,.big div";
  const io = still ? null : new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); io.unobserve(e.target);
  }), { rootMargin: "0px 0px -6% 0px" });
  const arm = root => {
    if (!io) return;
    root.querySelectorAll(sel).forEach((el, i) => {
      if (el.classList.contains("rv")) return;
      el.classList.add("rv"); el.style.transitionDelay = Math.min(i % 6, 5) * 60 + "ms"; io.observe(el);
    });
  };

  // count numbers up from zero
  const count = root => root.querySelectorAll(".stats strong").forEach(el => {
    const end = parseInt(el.textContent, 10); if (!end || still) return;
    const t0 = performance.now(), d = 900;
    const step = t => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = "0"; requestAnimationFrame(step);
  });

  // type the lead headline like a terminal
  const type = root => root.querySelectorAll("[data-type]").forEach(el => {
    if (el.dataset.typed) return; el.dataset.typed = 1;
    const full = el.textContent, cur = document.createElement("span"); cur.className = "cur"; cur.setAttribute("aria-hidden", "true");
    if (still) { el.append(cur); return; }
    el.setAttribute("aria-label", full);
    const box = document.createElement("span"); box.setAttribute("aria-hidden", "true");
    el.style.minHeight = el.offsetHeight + "px";
    el.textContent = ""; el.append(box, cur);
    let i = 0; const go = () => { i += 2; box.textContent = full.slice(0, i); if (i < full.length) setTimeout(go, 18); };
    setTimeout(go, 250);
  });

  const run = root => { arm(root); count(root); type(root); };
  window.newsploitFX = run;
  if (document.readyState !== "loading") run(document); else addEventListener("DOMContentLoaded", () => run(document));
})();
