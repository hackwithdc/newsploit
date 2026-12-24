/* newsploit news map: countries in today's news, with motion tied to the news.
   npMap(box, {W, hits, rank, links, pick, news}) draws it. Looks live in newsmap.css, one block per theme. */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const short = n => ({ "United States of America": "United States", "United Arab Emirates": "UAE" }[n] || n);
  const step = c => c >= 5 ? 4 : c >= 3 ? 3 : c;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const sv = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };

  /* The biggest piece of a country: the part to aim at (mainland US without Alaska, France without Guiana). */
  const mainland = d => {
    let best = null;
    for (const ring of d.split("M").slice(1)) {
      const n = ring.match(/-?[\d.]+/g).map(Number);
      let a = 0, cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0, j = n.length - 2; i < n.length; j = i, i += 2) {
        const f = n[j] * n[i + 1] - n[i] * n[j + 1];
        a += f; cx += (n[j] + n[i]) * f; cy += (n[j + 1] + n[i + 1]) * f;
        x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
      }
      if (a && (!best || Math.abs(a) > best.a)) best = { a: Math.abs(a), x: cx / (3 * a), y: cy / (3 * a), x0, y0, x1, y1 };
    }
    return best;
  };

  /* Latitude and longitude lines in the same projection as world.json (Natural Earth). */
  const graticule = () => {
    const pt = (lon, lat) => {
      const l = lon * Math.PI / 180, p = lat * Math.PI / 180, a = p * p, b = a * a;
      return [480 + 172.96 * l * (.8707 - .131979 * a + b * (-.013791 + b * (.003971 * a - .001529 * b))),
        250 - 172.96 * p * (1.007226 + a * (.015085 + b * (-.044475 + .028874 * a - .005916 * b)))].map(v => v.toFixed(1)).join(",");
    };
    let d = "";
    for (let lon = -150; lon <= 150; lon += 30) { d += "M"; for (let lat = -90; lat <= 90; lat += 6) d += (lat > -90 ? "L" : "") + pt(lon, lat); }
    for (let lat = -60; lat <= 60; lat += 30) d += "M" + pt(-180, lat) + "L" + pt(180, lat);
    return d;
  };

  /* Smooth zoom between two views (van Wijk and Nuij): pulls back a little on long trips. */
  const flight = (a, b) => {
    const r = 1.3, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, d = Math.sqrt(d2);
    if (d < 1e-3) { const S = Math.log(b.w / a.w) / r; return { S: Math.abs(S), at: t => ({ x: b.x, y: b.y, w: a.w * Math.exp(r * t * S) }) }; }
    const b0 = (b.w * b.w - a.w * a.w + r ** 4 * d2) / (2 * a.w * r * r * d), b1 = (b.w * b.w - a.w * a.w - r ** 4 * d2) / (2 * b.w * r * r * d);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / r;
    return { S, at: t => { const s = t * S, c = Math.cosh(r0), u = a.w / (r * r * d) * (c * Math.tanh(r * s + r0) - Math.sinh(r0));
      return { x: a.x + u * dx, y: a.y + u * dy, w: a.w * c / Math.cosh(r * s + r0) }; } };
  };

  window.npMap = (box, { W, hits, rank, links = [], pick, news }) => {
    const shape = {}, path = {}, pin = {}, names = rank.map(r => r[0]).filter(n => W.c.some(c => c.n === n));
    W.c.forEach(c => shape[c.n] = mainland(c.d));
    const arcs = links.filter(l => shape[l.from] && shape[l.to] && l.from !== l.to);
    const label = n => `${short(n)}, ${hits[n].length} news`;

    box.textContent = "";
    box.classList.add("nm");
    const stage = el("div", "nm-stage");
    const svg = sv("svg", { "aria-hidden": "true" }), cam = sv("g", {});
    svg.innerHTML = `<defs><pattern id="nm-h1" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5"/><path d="M0 0V5"/></pattern><pattern id="nm-h2" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4"/><path d="M0 0V4"/></pattern></defs>`;
    cam.append(sv("path", { d: W.sphere, class: "nm-sea" }), sv("path", { d: graticule(), class: "nm-grat" }));
    const all = W.c.map(c => c.d).join("");
    [2, 1].forEach(i => cam.append(sv("path", { d: all, class: "nm-coast c" + i })));
    W.c.forEach(c => {
      const p = path[c.n] = sv("path", { d: c.d, class: hits[c.n] ? "nm-c hit s" + step(hits[c.n].length) : "nm-c" });
      p.dataset.n = c.n; cam.append(p);
    });
    svg.append(cam);

    const fx = sv("svg", { class: "nm-fx", "aria-hidden": "true" });
    arcs.forEach(l => { l.g = sv("g", { class: "nm-arc" + (l.suspected ? " sus" : "") }); l.p = [sv("path", { class: "base" }), sv("path", { class: "run", pathLength: 100 })]; l.g.append(...l.p); fx.append(l.g); });

    const pins = el("div", "nm-pins"), aim = el("div", "nm-aim", "<i></i><i></i><i></i><i></i>");
    pins.append(aim);
    /* biggest last, so the busiest country is on top where pins sit close together */
    [...names].reverse().forEach(n => {
      const c = hits[n].length, s = step(c), b = pin[n] = el("button", "nm-pin s" + s, `${"<i></i>".repeat(s > 2 ? 2 : 1)}<b>${c > 1 ? c : ""}</b><span>${short(n)}</span>`);
      b.type = "button"; b.dataset.n = n; b.setAttribute("aria-label", label(n));
      b.style.setProperty("--off", (-(shape[n].x % 7) / 2.2).toFixed(2) + "s");
      pins.append(b);
    });

    const head = el("div", "nm-head", `<p aria-live="polite"><b></b><span></span></p><div><button type="button" class="nm-back" hidden>Whole map</button><button type="button" class="nm-still"></button></div>`);
    const foot = el("div", "nm-foot", `<p class="nm-key"><span>News today</span>${[["1", 1], ["2", 2], ["3 to 4", 3], ["5 or more", 4]].map(([t, s]) => `<span><i class="s${s}"></i>${t}</span>`).join("")}</p>`);
    if (arcs.length) {
      const ul = el("ul", "nm-links");
      arcs.forEach(l => {
        const li = el("li"), b = el("button", l.suspected ? "sus" : ""), x = news && news(l.rid);
        b.type = "button";
        const em = el("em"); em.textContent = `${short(l.from)} to ${short(l.to)}${l.suspected ? " (suspected)" : ""}`;
        b.append(em, " " + (l.label || (x && x.t) || ""));
        b.addEventListener("click", () => { pick(l.to); travel(l); });
        li.append(b); ul.append(li);
      });
      foot.prepend(ul);
    }
    const tip = el("div", "nm-tip"); tip.hidden = true;
    stage.append(svg, fx, pins, tip);
    box.append(head, stage, foot);
    const title = head.querySelector("b"), sub = head.querySelector("span"), back = head.querySelector(".nm-back"), still = head.querySelector(".nm-still");

    /* ---- camera: x, y is the map point in the middle, w is how many map units fit across ---- */
    let vw = 0, vh = 0, view = null, raf = 0, sel = null, focus = null;
    const world = () => ({ x: 484, y: 232, w: Math.max(905, 440 * vw / vh) });
    const frameOn = (x0, y0, x1, y1, pad) => {
      const w = Math.max((x1 - x0) * pad, (y1 - y0) * pad * vw / vh);
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: clamp(w, 150, world().w) };
    };
    const goal = () => {
      if (!focus) return world();
      if (focus.from) { const a = shape[focus.from], b = shape[focus.to]; return frameOn(Math.min(a.x, b.x), Math.min(a.y, b.y) - 30, Math.max(a.x, b.x), Math.max(a.y, b.y), 1.6); }
      const s = shape[focus]; return frameOn(s.x0, s.y0, s.x1, s.y1, 2.1);
    };
    const paint = () => {
      const k = vw / view.w, tx = vw / 2 - view.x * k, ty = vh / 2 - view.y * k;
      const at = (x, y) => [x * k + tx, y * k + ty];
      cam.setAttribute("transform", `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})`);
      for (const n of names) { const [x, y] = at(shape[n].x, shape[n].y); pin[n].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
      arcs.forEach(l => {
        const [x0, y0] = at(shape[l.from].x, shape[l.from].y), [x1, y1] = at(shape[l.to].x, shape[l.to].y);
        const h = Math.hypot(x1 - x0, y1 - y0) * .32, d = `M${x0.toFixed(1)},${y0.toFixed(1)}Q${((x0 + x1) / 2).toFixed(1)},${((y0 + y1) / 2 - h).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
        l.p.forEach(p => p.setAttribute("d", d));
      });
      if (sel && shape[sel]) {
        const s = shape[sel], [x0, y0] = at(s.x0, s.y0), [x1, y1] = at(s.x1, s.y1), g = 7;
        aim.style.transform = `translate(${(x0 - g).toFixed(1)}px,${(y0 - g).toFixed(1)}px)`;
        aim.style.width = (x1 - x0 + 2 * g).toFixed(1) + "px"; aim.style.height = (y1 - y0 + 2 * g).toFixed(1) + "px";
      }
    };
    /* names appear once the zoom has landed, busiest first, and only where they fit */
    const nameThem = () => {
      const k = vw / view.w, put = [];
      const spot = n => [(shape[n].x - view.x) * k + vw / 2, (shape[n].y - view.y) * k + vh / 2];
      const dots = names.map(n => [n, ...spot(n)]);
      names.forEach(n => {
        const [x, y] = spot(n), s = pin[n].lastElementChild, l = x + s.offsetLeft, b = [l - 3, y - 9, l + s.offsetWidth + 3, y + 9];
        const free = n !== sel && x > 0 && b[1] > 0 && b[2] < vw && b[3] < vh
          && !put.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])
          && !dots.some(d => d[0] !== n && d[1] > b[0] - 8 && d[1] < b[2] + 8 && d[2] > b[1] - 6 && d[2] < b[3] + 6);
        pin[n].classList.toggle("lab", free && view.w < 520); if (free) put.push(b);
      });
    };
    const fly = () => {
      cancelAnimationFrame(raf);
      const to = goal();
      if (!vw) return;
      names.forEach(n => pin[n].classList.remove("lab"));
      if (!view || isStill()) { view = to; paint(); nameThem(); return; }
      const f = flight(view, to), ms = clamp(f.S * 620, 450, 1300), t0 = performance.now();
      const tick = now => {
        const t = clamp((now - t0) / ms, 0, 1), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        view = t < 1 ? f.at(e) : to; paint();
        if (t < 1) raf = requestAnimationFrame(tick); else nameThem();
      };
      raf = requestAnimationFrame(tick);
    };

    const heading = () => {
      back.hidden = !focus;
      if (!focus) { title.textContent = names.length; sub.textContent = `countr${names.length === 1 ? "y" : "ies"} in today's news`; }
      else { const n = focus.to || focus; title.textContent = short(n); sub.textContent = `${hits[n] ? hits[n].length : 0} news`; }
    };
    const select = (n, zoom) => {
      if (sel) { path[sel].classList.remove("sel"); pin[sel] && pin[sel].classList.remove("sel"); }
      sel = path[n] ? n : null;
      if (sel) { path[n].classList.add("sel"); pin[n] && pin[n].classList.add("sel"); cam.append(path[n]); aim.classList.remove("on"); void aim.offsetWidth; aim.classList.add("on"); }
      if (zoom) { focus = sel; heading(); fly(); } else if (view) paint();
    };
    const travel = l => { focus = l; heading(); fly(); };
    const out = () => { if (!focus) return; focus = null; heading(); fly(); };

    /* ---- stop and start the motion: the reader's choice is kept ---- */
    let stopped = false; try { stopped = localStorage.getItem("np-map-still") === "1"; } catch (e) {}
    const isStill = () => stopped || reduced.matches;
    const paintStill = () => {
      box.classList.toggle("still", isStill()); still.hidden = reduced.matches;
      still.innerHTML = stopped ? '<svg viewBox="0 0 16 16"><path d="M5 3l8 5-8 5z"/></svg>' : '<svg viewBox="0 0 16 16"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>';
      still.title = stopped ? "Play the map's motion" : "Stop the map's motion"; still.setAttribute("aria-label", still.title);
    };
    still.addEventListener("click", () => { stopped = !stopped; try { localStorage.setItem("np-map-still", stopped ? "1" : "0"); } catch (e) {} paintStill(); });
    reduced.addEventListener("change", paintStill);

    /* ---- countries appear one by one, from east to west like the morning ---- */
    let shown = false;
    const reveal = () => {
      if (shown) return; shown = true;
      const order = [...names].sort((a, b) => shape[b].x - shape[a].x), gap = Math.min(150, 2400 / order.length);
      const on = n => { path[n].classList.add("on"); pin[n].classList.add("on"); if (!isStill()) { path[n].classList.add("in"); setTimeout(() => path[n].classList.remove("in"), 1000); } };
      const done = () => { box.classList.add("ready"); heading(); };
      if (isStill()) { order.forEach(on); done(); return; }
      order.forEach((n, i) => setTimeout(() => { on(n); if (!focus) title.textContent = i + 1; if (i === order.length - 1) setTimeout(done, 500); }, 250 + i * gap));
    };
    new IntersectionObserver(es => es.forEach(e => {
      box.classList.toggle("away", !e.isIntersecting);
      if (e.intersectionRatio >= .35) reveal();
    }), { threshold: [0, .35] }).observe(stage);

    /* ---- pointer ---- */
    const showTip = (n, ev) => {
      const r = stage.getBoundingClientRect();
      tip.textContent = hits[n] ? `${short(n)} · ${hits[n].length} news` : `${short(n)} · no news today`;
      tip.classList.toggle("none", !hits[n]); tip.hidden = false;
      const half = tip.offsetWidth / 2 + 6;
      tip.style.left = clamp(ev.clientX - r.left, half, vw - half) + "px"; tip.style.top = Math.max(38, ev.clientY - r.top) + "px";
    };
    let over = null, tipT = 0;
    const hover = n => { if (over === n) return; if (over) { path[over].classList.remove("hov"); pin[over].classList.remove("hov"); } over = n; if (n) { path[n].classList.add("hov"); pin[n].classList.add("hov"); } };
    const target = ev => { const t = ev.target.closest("[data-n]"); return t ? t.dataset.n : null; };
    stage.addEventListener("pointermove", ev => { if (ev.pointerType === "touch") return; const n = target(ev); hover(n && hits[n] ? n : null); if (n && hits[n]) showTip(n, ev); else tip.hidden = true; });
    stage.addEventListener("pointerleave", ev => { if (ev.pointerType === "touch") return; hover(null); tip.hidden = true; });
    stage.addEventListener("click", ev => {
      const n = target(ev); clearTimeout(tipT);
      if (n && hits[n]) { tip.hidden = true; if (focus === n) out(); else pick(n); }
      else if (n) { showTip(n, ev); tipT = setTimeout(() => tip.hidden = true, 1600); }
      else out();
    });
    box.addEventListener("keydown", ev => { if (ev.key === "Escape" && focus) { out(); ev.stopPropagation(); } });
    back.addEventListener("click", out);

    new ResizeObserver(() => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h || (w === vw && h === vh)) return;
      vw = w; vh = h; cancelAnimationFrame(raf); view = goal(); paint(); nameThem();
    }).observe(stage);
    heading(); title.textContent = isStill() ? names.length : 0; paintStill();
    return { select };
  };
})();
