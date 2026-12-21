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

  // reveal blocks as they scroll into view
  const sel = ".stats>div,.lead>*,.sect,.card,.srcgrid a,.subband .in>*,main.w>*,footer.site .top>*,.ph,.big div";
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
