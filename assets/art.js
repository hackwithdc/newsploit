/* newsploit illustrations: original, flat editorial art drawn as inline SVG.
   One motif per type of news, coloured from the current theme, with small
   variations seeded from the headline so no two cards look identical. */
(function () {
  const TYPES = [
    ["ransomware", /ransom|extort|lockbit|encrypts? (files|systems)/i, "Ransomware"],
    ["vuln", /flaw|vulnerab|zero-?day|cve-|patch|bug|exploit|rce|injection|bypass|update/i, "Vulnerability"],
    ["keys", /\bkeys?\b|secret|credential|password|token|mfa|passkey|cookie|session|sign(ed)?[- ]in|login|account takeover/i, "Stolen access"],
    ["phishing", /phish|scam|fake|lure|impersonat|smish|vish/i, "Phishing"],
    ["malware", /malware|botnet|trojan|stealer|backdoor|spyware|worm|loader|rootkit|campaign/i, "Malware"],
    ["breach", /breach|stole|steal|leak|expos|theft|data of|records|cyberattack|hack(ed|ers)? (into|breach)/i, "Data breach"],
    ["policy", /law|regulat|fine[sd]?\b|court|charged|arrest|sentenc|government|bill\b|\bact\b|lawmaker|policy|sanction|guidance|standard|compliance|privacy/i, "Policy and law"],
    ["ai", /\bai\b|artificial intelligence|llm|model|agent|chatbot|copilot|openai|anthropic|claude|gpt/i, "AI"],
    ["cloud", /cloud|tenant|microsoft 365|azure|aws|saas|dns|server/i, "Cloud"]
  ];
  const LABEL = Object.fromEntries(TYPES.map(t => [t[0], t[2]]));
  LABEL.net = "Security";

  // score each type: headline matches count double, so the headline decides
  function typeOf(text) {
    const parts = String(text || "").split("\n"), head = parts[0], rest = parts.slice(1).join(" ");
    let best = "net", score = 0;
    TYPES.forEach(([k, re], i) => {
      const g = new RegExp(re.source, "gi");
      const s = (head.match(g) || []).length * 10 + Math.min(3, (rest.match(g) || []).length) - i * 0.01;
      if (s > score) { score = s; best = k; }
    });
    return best;
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < (s || "").length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rnd(seed) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1000) / 1000; }; }

  const T = (p, c) => `color-mix(in srgb,var(--${c || "hot"}) ${p}%,var(--panel))`;
  const HOT = "var(--hot)", BLUE = "var(--blue,#2563eb)", INK = "var(--ink)", PANEL = "var(--panel)", BG = "var(--bg)";

  // shared background: soft field, two faint orbit rings, a few dots
  function bg(r, id) {
    const cx = 60 + r() * 280, cy = 40 + r() * 140;
    let dots = "";
    for (let i = 0; i < 7; i++) dots += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 225).toFixed(0)}" r="${(1.5 + r() * 2.5).toFixed(1)}" style="fill:${T(35, i % 2 ? "blue" : "hot")}"/>`;
    return `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${T(10)}"/><stop offset="1" style="stop-color:${T(14, "blue")}"/></linearGradient></defs>
<rect width="400" height="225" fill="url(#g${id})"/>
<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="120" fill="none" style="stroke:${T(22)}" stroke-width="1"/>
<circle cx="${(400 - cx).toFixed(0)}" cy="${(225 - cy).toFixed(0)}" r="80" fill="none" style="stroke:${T(22, "blue")}" stroke-width="1"/>${dots}`;
  }

  const M = {
    // a stack of record cards, the top one sliding out of the stack
    breach: r => {
      let s = "";
      for (let i = 3; i >= 1; i--) s += `<rect x="${130 + i * 8}" y="${58 + i * 10}" width="140" height="96" rx="10" style="fill:${T(18 + i * 8, "blue")}"/>`;
      s += `<g transform="translate(${40 + r() * 10} -6) rotate(-9 230 110)"><rect x="150" y="54" width="140" height="96" rx="10" style="fill:${PANEL};stroke:${HOT}" stroke-width="2"/>
<rect x="166" y="72" width="60" height="8" rx="4" style="fill:${HOT}"/><rect x="166" y="90" width="104" height="6" rx="3" style="fill:${T(40, "ink")}"/><rect x="166" y="104" width="88" height="6" rx="3" style="fill:${T(30, "ink")}"/><rect x="166" y="118" width="96" height="6" rx="3" style="fill:${T(30, "ink")}"/></g>
<path d="M300 150 q30 10 52 -8" fill="none" style="stroke:${HOT}" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round"/>`;
      return s;
    },
    // folder held shut by a ring, with a countdown arc
    ransomware: r => `<path d="M120 80 h60 l14 14 h86 a10 10 0 0 1 10 10 v70 a10 10 0 0 1 -10 10 h-160 a10 10 0 0 1 -10 -10 v-84 a10 10 0 0 1 10 -10z" style="fill:${T(30, "blue")}"/>
<rect x="110" y="104" width="180" height="80" rx="10" style="fill:${T(50, "blue")}"/>
<rect x="104" y="132" width="192" height="16" rx="8" style="fill:${HOT}"/>
<circle cx="200" cy="140" r="30" style="fill:${PANEL};stroke:${HOT}" stroke-width="4"/>
<circle cx="200" cy="140" r="20" fill="none" style="stroke:${T(30)}" stroke-width="4"/>
<path d="M200 120 a20 20 0 1 1 -${(14 + r() * 5).toFixed(1)} 34" fill="none" style="stroke:${HOT}" stroke-width="4" stroke-linecap="round"/>
<path d="M200 140 v-10 M200 140 l7 5" style="stroke:${INK}" stroke-width="3" stroke-linecap="round"/>`,
    // a key and its ghost copy
    keys: r => {
      const key = (x, y, st, f) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="0" r="26" style="${f}"/><circle cx="0" cy="0" r="10" style="fill:${BG}"/><rect x="22" y="-7" width="92" height="14" rx="7" style="${f}"/><rect x="88" y="5" width="10" height="18" rx="3" style="${f}"/><rect x="104" y="5" width="10" height="12" rx="3" style="${f}"/></g>`;
      const dy = (r() * 10).toFixed(0);
      return key(130, 92 + +dy, 0, `fill:${HOT}`) + key(158, 140 - +dy, 0, `fill:none;stroke:${BLUE};stroke-width:2.5;stroke-dasharray:5 5`) +
        `<path d="M300 70 l14 -14 M308 84 l22 -4 M296 56 l-2 -20" style="stroke:${T(60)}" stroke-width="3" stroke-linecap="round"/>`;
    },
    // a shield with a missing segment and a probing arrow
    vuln: r => {
      const a = (r() * 30 - 15).toFixed(0);
      return `<path d="M200 40 l70 24 v52 c0 42 -32 66 -70 80 c-38 -14 -70 -38 -70 -80 v-52z" style="fill:${T(40, "blue")}"/>
<path d="M200 56 l56 19 v41 c0 33 -25 52 -56 64 c-31 -12 -56 -31 -56 -64 v-41z" style="fill:${PANEL}"/>
<path d="M226 64 l-14 30 l18 8 l-20 34" fill="none" style="stroke:${HOT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
<g transform="rotate(${a} 200 120)"><path d="M60 170 L150 130" style="stroke:${HOT}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><path d="M150 130 l-14 -1 l7 12z" style="fill:${HOT}"/></g>
<rect x="290" y="150" width="64" height="22" rx="11" style="fill:${HOT}"/><rect x="302" y="158" width="40" height="6" rx="3" style="fill:${BG}"/>`;
    },
    // an envelope with a hook-shaped tail
    phishing: r => `<rect x="120" y="66" width="160" height="104" rx="12" style="fill:${T(45, "blue")}"/>
<path d="M124 72 l76 56 l76 -56" fill="none" style="stroke:${PANEL}" stroke-width="5" stroke-linejoin="round"/>
<path d="M280 40 v70 a22 22 0 0 1 -44 0 v-8" fill="none" style="stroke:${HOT}" stroke-width="5" stroke-linecap="round"/>
<path d="M236 102 l-8 10 l14 2z" style="fill:${HOT}"/>
<circle cx="280" cy="36" r="6" style="fill:${HOT}"/>
<rect x="${(60 + r() * 20).toFixed(0)}" y="150" width="46" height="8" rx="4" style="fill:${T(50)}"/>`,
    // a hub with infected nodes spreading
    malware: r => {
      const pts = [[110, 70], [100, 160], [300, 60], [310, 165], [200, 40], [200, 190]];
      let s = "";
      pts.forEach(([x, y], i) => {
        const bad = r() < .45 || i === 0;
        s += `<path d="M200 115 L${x} ${y}" style="stroke:${bad ? HOT : T(40, "blue")}" stroke-width="2.5" ${bad ? 'stroke-dasharray="5 5"' : ""}/>`;
        s += `<circle cx="${x}" cy="${y}" r="${bad ? 13 : 10}" style="fill:${bad ? HOT : T(55, "blue")}"/>`;
      });
      return s + `<circle cx="200" cy="115" r="30" style="fill:${PANEL};stroke:${INK}" stroke-width="3"/><circle cx="200" cy="115" r="12" style="fill:${HOT}"/>`;
    },
    // a balance with a document on one side
    policy: r => {
      const t = (r() * 10 - 5).toFixed(1);
      return `<rect x="196" y="60" width="8" height="120" rx="4" style="fill:${INK}"/><rect x="160" y="176" width="80" height="12" rx="6" style="fill:${INK}"/>
<g transform="rotate(${t} 200 66)"><rect x="110" y="62" width="180" height="8" rx="4" style="fill:${INK}"/>
<path d="M128 70 l-22 50 h44z" style="fill:${T(45, "blue")}"/><path d="M272 70 l-22 50 h44z" style="fill:${T(45)}"/>
<rect x="120" y="96" width="16" height="20" rx="2" style="fill:${PANEL}"/><rect x="258" y="92" width="28" height="22" rx="3" style="fill:${HOT}"/></g>
<circle cx="200" cy="56" r="10" style="fill:${HOT}"/>`;
    },
    // a chat bubble made of connected nodes
    ai: r => {
      let s = `<path d="M120 60 h160 a16 16 0 0 1 16 16 v70 a16 16 0 0 1 -16 16 h-100 l-30 24 v-24 h-30 a16 16 0 0 1 -16 -16 v-70 a16 16 0 0 1 16 -16z" style="fill:${T(40, "blue")}"/>`;
      const n = [[150, 90], [200, 80], [250, 95], [170, 130], [230, 132]];
      n.forEach(([x, y], i) => n.slice(i + 1).forEach(([x2, y2]) => { if (r() < .6) s += `<path d="M${x} ${y} L${x2} ${y2}" style="stroke:${PANEL}" stroke-width="2"/>`; }));
      n.forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="${i === 2 ? 10 : 7}" style="fill:${i === 2 ? HOT : PANEL}"/>`);
      return s + `<circle cx="310" cy="60" r="14" style="fill:${HOT}"/>`;
    },
    // a cloud with linked boxes below, one of them lit
    cloud: r => {
      const hot = Math.floor(r() * 3);
      let s = `<path d="M150 110 a30 30 0 0 1 20 -52 a42 42 0 0 1 78 -6 a30 30 0 0 1 22 58z" style="fill:${T(45, "blue")}"/>`;
      [140, 200, 260].forEach((x, i) => { s += `<path d="M${x} 110 V150" style="stroke:${T(50, "blue")}" stroke-width="3"/><rect x="${x - 24}" y="150" width="48" height="34" rx="7" style="fill:${i === hot ? HOT : PANEL};stroke:${i === hot ? HOT : T(50, "blue")}" stroke-width="2"/>`; });
      return s;
    },
    // a calm network of nodes
    net: r => {
      let s = "", p = [];
      for (let i = 0; i < 9; i++) p.push([90 + r() * 220, 45 + r() * 135]);
      p.forEach(([x, y], i) => { const q = p[(i + 1) % p.length]; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} L${q[0].toFixed(0)} ${q[1].toFixed(0)}" style="stroke:${T(45, "blue")}" stroke-width="2"/>`; });
      p.forEach(([x, y], i) => s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${i ? 8 : 12}" style="fill:${i ? PANEL : HOT};stroke:${i ? T(55, "blue") : HOT}" stroke-width="2"/>`);
      return s;
    }
  };

  let n = 0;
  window.npArt = function (text, opts) {
    opts = opts || {};
    const k = opts.type || typeOf(text), r = rnd(hash(text) || 7), id = "a" + (n++);
    const sc = (0.85 + r() * 0.25).toFixed(2), dx = ((r() - 0.5) * 70).toFixed(0), dy = ((r() - 0.5) * 24).toFixed(0), flip = r() < 0.35;
    const g = `<g transform="translate(${dx} ${dy}) translate(200 112) scale(${flip ? -sc : sc} ${sc}) translate(-200 -112)">${M[k](r)}</g>`;
    return `<svg class="art art-${k}" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: ${LABEL[k]}">${bg(r, id)}${g}</svg>`;
  };
  window.npArtType = t => LABEL[typeOf(t)];
  window.npArtKind = typeOf;
})();
