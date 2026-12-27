"""Pages that sit beside each edition: one page per news item, topic pages and the RSS feed.

Called by build.py. Every page reuses the shell of start.html (header, footer,
styles), so it matches the rest of the site.
"""
import datetime as dt
import html
import json
import re
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hackwithdc.github.io/newsploit/"
ROUND = re.compile(r"^(Also|Other|Earlier|Internet Storm Center)")
LOCAL = ["index.html", "start.html", "archive.html", "about.html", "method.html", "subscribe.html", "topics.html", "interview.html"]
AUDIENCE = "Cyber news you can learn from, for students and people starting in security or GRC."

# Topics, matched against the headline first, then the summary. First match wins.
# Each one: id, name, a plain line that says what it is, and the words that place news in it.
TOPICS = [
    ("ransomware", "Ransomware", "Attackers lock a company's files and ask for money to unlock them.",
     r"ransomware|extortion|encrypt(ed|s) files"),
    ("vulnerability", "Flaws and patches", "Weak spots found in software, and the updates that fix them.",
     r"zero-day|0-day|\bcve-|vulnerab|\bflaw|\bbugs?\b|patch|exploit"),
    ("breach", "Data breaches", "Someone got in, and private information was seen or taken.",
     r"breach|leak|exposed|stolen data|data theft|\brecords\b"),
    ("phishing", "Phishing and scams", "Fake messages and websites that trick people into helping the attacker.",
     r"phish|\bscam|\bfake|social engineering|impersonat|pig butchering"),
    ("malware", "Malware", "Harmful software: password stealers, spyware and hidden back doors.",
     r"malware|stealer|trojan|backdoor|botnet|spyware|\bworm|loader\b|\brats?\b"),
    ("identity", "Stolen access", "Passwords, keys and logins that end up in the wrong hands.",
     r"credential|password|\bsecrets?\b|\btokens?\b|account takeover|\bmfa\b|\blogins?\b|\bkeys?\b"),
    ("policy", "Law, policy and privacy", "New rules, court cases, fines and standards.",
     r"\blaws?\b|lawmaker|regulat|\bfine[sd]?\b|privacy|gdpr|\bacts?\b|\bcourt|indict|arrest|sentenced|sanction|policy|nist|enisa|standard|complian|\bcsf\b"),
    ("ai", "AI", "Attacks that use AI, and attacks on AI tools.",
     r"\bai\b|artificial intelligence|\bllms?\b|\bagents?\b|chatbot"),
]
TOPIC_NAMES = {k: n for k, n, _, _ in TOPICS} | {"other": "Other news"}
TOPIC_ABOUT = {k: a for k, _, a, _ in TOPICS} | {"other": "Podcasts, big changes and news that doesn't fit one kind of attack."}
TOPIC_ICON = {"ransomware": "lock", "vulnerability": "bug", "breach": "door", "phishing": "mail", "malware": "octagon",
              "identity": "key", "policy": "scale", "ai": "zap", "other": "globe"}


def topic_of(x):
    for field in ("t", "sum"):
        text = re.sub(r"<[^>]+>", " ", x.get(field) or "")
        for k, _, _, rx in TOPICS:
            if re.search(rx, text, re.I):
                return k
    return "other"


def esc(s):
    return html.escape(str(s or ""), quote=True)


def shell(prefix, title, desc, url, image, body):
    """Wrap body in start.html's header and footer, with this page's own title and preview."""
    src = (ROOT / "start.html").read_text()
    head, rest = src.split("<main", 1)
    tail = rest.split("</main>", 1)[1]
    # drop the Start here page's own script
    tail = re.sub(r'^\s*<script>\s*document\.addEventListener\("DOMContentLoaded".*?</script>', "", tail, count=1, flags=re.S)
    head = re.sub(r"<title>.*?</title>", f"<title>{esc(title)}</title>", head, count=1, flags=re.S)
    for attr, val in (("og:title", title), ("twitter:title", title), ("og:description", desc),
                      ("twitter:description", desc), ("og:url", url), ("og:image", image), ("twitter:image", image)):
        key = "property" if attr.startswith("og:") else "name"
        head = re.sub(rf'<meta {key}="{re.escape(attr)}" content="[^"]*">',
                      f'<meta {key}="{attr}" content="{esc(val)}">', head)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(desc)}">', head)
    head = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{esc(url)}">', head)
    head = head.replace('aria-current="page"', "")
    page = head + "<main" + body + "</main>" + tail
    if prefix:
        page = re.sub(r'(href|src)="(assets/[^"]*)"', rf'\1="{prefix}\2"', page)
        for p in LOCAL:
            page = page.replace(f'href="{p}', f'href="{prefix}{p}')
    return page


def share(url, title):
    u, t = esc(url), html.escape(title + " · explained on newsploit")
    from urllib.parse import quote
    qu, qt = quote(url, safe=""), quote(title + " · explained on newsploit", safe="")
    return (f'<div class="share" aria-label="Share this news"><span>Share</span>'
            f'<a href="https://wa.me/?text={qt}%20{qu}" target="_blank" rel="noopener">WhatsApp</a>'
            f'<a href="https://www.linkedin.com/sharing/share-offsite/?url={qu}" target="_blank" rel="noopener">LinkedIn</a>'
            f'<a href="https://x.com/intent/post?text={qt}&amp;url={qu}" target="_blank" rel="noopener">X</a>'
            f'<button type="button" class="copyl" data-u="{u}">Copy link</button></div>'
            '<script>document.addEventListener("click",e=>{const b=e.target.closest(".copyl");if(!b)return;'
            'const done=()=>{b.textContent="Link copied";setTimeout(()=>b.textContent="Copy link",1800)};'
            'navigator.clipboard?navigator.clipboard.writeText(b.dataset.u).then(done,done):done()})</script>')


def item_body(d, s, i, x, prefix):
    sname = s.get("short") or s["name"]
    by = (x.get("by") or "").strip()
    who = "" if not by or by.lower() in (sname.lower(), s["name"].lower()) else f"<b>{esc(by)}</b> at "
    topic = topic_of(x)
    url = f"{SITE}editions/{d['date']}/n/{s['id']}-{i}/"
    parts = [f' class="w st-page item-page"><p class="kicker"><a href="{prefix}topics.html#{topic}">{esc(TOPIC_NAMES[topic])}</a> · {esc(d["day"])}</p>',
             f"<h1>{esc(x['t'])}</h1>",
             f'<p class="credit">newsploit\'s summary of reporting by {who}<a href="{esc(x["u"])}" target="_blank" rel="noopener">{esc(s["name"])} ↗</a> · {esc(x.get("d"))}</p>']
    if x.get("update"):
        parts.append(f'<div class="rd-upd"><b>What is new</b><p>{esc(x["update"])}</p></div>')
    parts.append(f'<section class="rd-s rd-what"><h5>What happened</h5><p class="rd-lead">{esc(x.get("simple") or x.get("sum"))}</p>')
    if x.get("simple") and x.get("sum"):
        parts.append(f'<details class="rd-more"><summary>Read the technical details</summary><p>{esc(x["sum"])}</p>{"".join(x.get("body") or [])}</details>')
    parts.append("</section>")
    if x.get("india"):
        parts.append(f'<section class="rd-s rd-in"><h5>What this means in India</h5><p>{esc(x["india"])}</p></section>')
    if x.get("interview"):
        parts.append(f'<section class="rd-s rd-iv"><h5>How to explain this in an interview</h5><p>{esc(x["interview"])}</p><a class="iv-all" href="{prefix}interview.html#{d["date"]}-{s["id"]}-{i}">See all interview tips</a></section>')
    if x.get("grc"):
        parts.append(f'<section class="rd-s rd-grc"><h5>What it teaches · GRC view</h5><p>{esc(x["grc"])}</p></section>')
    if x.get("terms"):
        parts.append('<section class="rd-s rd-ppl"><h5>Terms</h5><dl class="rd-terms">' +
                     "".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in x["terms"]) + "</dl></section>")
    btns = [f'<a class="btn pri" href="{prefix}editions/{d["date"]}/#{s["id"]}-{i}">Read all of this edition</a>',
            f'<a class="btn" href="{esc(x["u"])}" target="_blank" rel="noopener">Read the original at {esc(sname)} ↗</a>']
    if x.get("primary"):
        btns.append(f'<a class="btn" href="{esc(x["primary"][1])}" target="_blank" rel="noopener">{esc(x["primary"][0])} ↗</a>')
    parts.append(f'<div class="acts">{"".join(btns)}</div>')
    parts.append(share(url, x["t"]))
    parts.append('<p class="ailine">Written with AI help from the original reporting. Approved by DC, who then reads the originals. '
                 f'<a href="{prefix}method.html">How we work</a></p>')
    return "".join(parts), url, topic


def all_items():
    """Every first-run news item across editions, newest edition first."""
    out, seen = [], set()
    for f in sorted((ROOT / "editions").glob("*/edition.json")):
        d = json.loads(f.read_text())
        for s in d["sources"]:
            for i, x in enumerate(s["st"]):
                key = (x.get("u") or "").split("#")[0].rstrip("/")
                if ROUND.match(x["t"]) or (key in seen and not x.get("update")):
                    continue
                seen.add(key)
                out.append((d, s, i, x))
    out.reverse()
    return out


def build_items(d):
    """Write a page (and a link-preview picture) for each new news item in edition d."""
    n = 0
    for s in d["sources"]:
        for i, x in enumerate(s["st"]):
            if ROUND.match(x["t"]):
                continue
            folder = ROOT / "editions" / d["date"] / "n" / f"{s['id']}-{i}"
            folder.mkdir(parents=True, exist_ok=True)
            prefix = "../../../../"
            body, url, topic = item_body(d, s, i, x, prefix)
            desc = (x.get("simple") or x.get("sum") or "")[:200]
            (folder / "index.html").write_text(shell(prefix, f"{x['t']} · newsploit", desc, url, f"{SITE}editions/{d['date']}/og.png", body))
            n += 1
    return n


def day_name(d):
    return dt.date.fromisoformat(d["date"]).strftime("%A %-d %B")


def is_must(s, x):
    from build import priority
    return priority(s["id"], x) == "must"


DECK = 6  # cards in one topic's set


def pick_cards(rows):
    """The short set of cards for a topic: the newest news written in simple words, the ones with a question first."""
    ready = ([r for r in rows if r[3].get("simple")] or rows)[:DECK * 2]
    asks = [r for r in ready if r[3].get("guess") or r[3].get("quiz")]
    keep = (asks + [r for r in ready if r not in asks])[:DECK]
    return [r for r in ready if r in keep]


def news_row(d, s, i, x, lead=False, sets=""):
    """One news item in a topic: the headline, what happened in simple words, and where it came from.
    `sets` names the card sets it belongs to: "all", "today" or both."""
    simple = x.get("simple") or x.get("sum")
    tip = '<i class="ivt">Interview tip</i>' if x.get("interview") else ""
    cover = f'<span class="tpx-cv" data-t="{esc(x["t"])}" data-s="{esc(x.get("sum"))}"></span>' if lead else ""
    ask = f' data-day="{day_name(d)}"'
    if sets:
        kind = "guess" if x.get("guess") else "quiz" if x.get("quiz") else ""
        ask += f' data-card="{kind}" data-in="{sets}" data-s="{esc(x.get("sum"))}"'
        if kind:
            ask += f' data-ask="{esc(json.dumps(x[kind], ensure_ascii=False))}"'
    return (f'<a class="tpx-row{" lead" if lead else ""}" href="editions/{d["date"]}/n/{s["id"]}-{i}/" data-ed="{d["date"]}" data-rid="{s["id"]}-{i}"{ask}>{cover}'
            f'<span class="tpx-tx"><strong><span class="ul">{esc(x["t"])}</span></strong><span class="tpx-p">{esc(simple)}</span>'
            f'<span class="tpx-by">{esc(s.get("short") or s["name"])}{tip}<i class="tpx-rd">Read</i></span></span></a>')


def by_day(rows, make):
    """Group (d, s, i, x) rows under their edition's day."""
    out, last = [], None
    for r in rows:
        if r[0]["date"] != last:
            last = r[0]["date"]
            out.append(f'{"</div>" if out else ""}<div class="tpx-day"><h3>{day_name(r[0])}</h3>')
        out.append(make(*r))
    return "".join(out) + ("</div>" if out else "")


def write_page(name, title, desc, body, scripts=""):
    page = shell("", title, desc, SITE + name, SITE + "assets/og.png", body)
    page = re.sub(rf'(<nav class="sitenav".*?<a href="{re.escape(name)}")', r'\1 aria-current="page"', page, count=1, flags=re.S)
    page = page.replace("</head>", '<link rel="stylesheet" href="assets/topics.css"></head>', 1)
    (ROOT / name).write_text(page.replace("</body>", scripts + "</body>", 1))


def build_topics(groups):
    """topics.html: pick a topic, then read only that one. Without JavaScript every topic simply shows in turn."""
    order = [k for k in TOPIC_NAMES if k in groups]
    for k in order:  # newest edition first, must-know news first within a day
        groups[k].sort(key=lambda r: (-dt.date.fromisoformat(r[0]["date"]).toordinal(), not is_must(r[1], r[3])))
    count = lambda n: f'{n} news item{"" if n == 1 else "s"}'
    dates = [r[0]["date"] for k in order for r in groups[k]]
    newest = max(dates)
    cards = {k: pick_cards(groups[k]) for k in order}
    today = {k: pick_cards([r for r in groups[k] if r[0]["date"] == newest]) for k in order}
    sets_of = lambda k, x: " ".join(n for n, c in (("all", cards[k]), ("today", today[k])) if any(x is r[3] for r in c))
    tone = "012120201"
    tiles = "".join(
        f'<a class="tpx-tile c{tone[n % 9]}" href="#{k}" data-ic="{TOPIC_ICON[k]}"><strong>{esc(TOPIC_NAMES[k])}</strong>'
        f'<span class="tpx-new">{esc((cards[k] or groups[k])[0][3]["t"])}</span><span class="tpx-n">{len(cards[k])} cards</span></a>' for n, k in enumerate(order))
    rail = "".join(f'<a href="#{k}/all" data-k="{k}"><span>{esc(TOPIC_NAMES[k])}</span><b>{len(groups[k])}</b></a>' for k in order)
    secs = []
    for n, k in enumerate(order):
        rows, nxt = groups[k], order[(n + 1) % len(order)]
        secs.append(
            f'<section class="tpx-sec" id="{k}" aria-labelledby="h-{k}"><header><h2 id="h-{k}" tabindex="-1">{esc(TOPIC_NAMES[k])}</h2><p>{esc(TOPIC_ABOUT[k])}</p>'
            f'<div class="tpx-prog"><span>{count(len(rows))}</span><i><i></i></i></div><a class="btn tpx-play" href="#{k}">Read as cards</a></header>'
            + by_day(rows, lambda d, s, i, x: news_row(d, s, i, x, x is rows[0][3], sets_of(k, x)))
            + f'<a class="tpx-next" href="#{nxt}/all"><span>Next topic</span><strong>{esc(TOPIC_NAMES[nxt])}</strong></a></section>')
    body = (f' class="w tpx" data-newest="{newest}" data-first="{min(dates)}"><div class="tpx-top"><div><h1>Topics</h1><p class="lede">Pick a cover. Each one opens a few quick cards from the real news.</p></div>'
            '<label class="tpx-q"><span class="sr">Search all news</span><input type="search" placeholder="Search all news" autocomplete="off"></label></div>'
            '<div class="tpx-when" role="group" aria-label="Which news to show"><div><button type="button" data-m="today">Today</button>'
            '<button type="button" data-m="all">All news</button></div><p aria-live="polite"></p></div>'
            f'<div class="tpx-tiles">{tiles}</div>'
            f'<div class="tpx-g"><nav class="tpx-rail" aria-label="Topics"><a class="tpx-back" href="#">All topics</a>{rail}</nav><div class="tpx-m">{"".join(secs)}</div></div>'
            '<section class="tpx-found" aria-live="polite" hidden><h2></h2><div></div></section>')
    write_page("topics.html", "Browse the news by topic · newsploit",
               "Every newsploit news item, sorted by topic: ransomware, data breaches, flaws, phishing and more.",
               body, '<script src="assets/art.js"></script><script src="assets/topics.js"></script>')


def tip_card(d, s, i, x):
    k = topic_of(x)
    link = f'editions/{d["date"]}/n/{s["id"]}-{i}/'
    return (f'<article class="ivx" id="{d["date"]}-{s["id"]}-{i}" data-k="{k}"><p class="ivx-k">{esc(TOPIC_NAMES[k])}</p>'
            f'<h4><a href="{link}">{esc(x["t"])}</a></h4><div class="ivx-say"><b>What you could say</b><p>{esc(x["interview"])}</p></div>'
            f'<div class="ivx-a"><a href="{link}">Read the news</a><button type="button" class="ivx-copy">Copy</button>'
            f'<button type="button" class="ivx-note" data-src="{esc(s["name"])}">Save to my notes</button></div></article>')


def build_interview(items):
    """interview.html: every interview tip from every edition, newest first."""
    rows = [r for r in items if r[3].get("interview")]
    rows.sort(key=lambda r: (-dt.date.fromisoformat(r[0]["date"]).toordinal(), not is_must(r[1], r[3])))
    have = [k for k in TOPIC_NAMES if any(topic_of(r[3]) == k for r in rows)]
    # filters only help once there is something to filter
    chips = ""
    if len(rows) > 8 and len(have) > 1:
        chips = ('<div class="ivx-f" role="group" aria-label="Show"><button type="button" data-k="" aria-pressed="true">All</button>'
                 + "".join(f'<button type="button" data-k="{k}" aria-pressed="false">{esc(TOPIC_NAMES[k])}</button>' for k in have) + "</div>")
    body = (' class="w tpx ivp"><div class="tpx-top"><div><h1>Interview tips</h1>'
            '<p class="lede">Interviewers often ask about a recent attack. Each tip is a short answer you can say in your own words: '
            'what happened, and what would have helped.</p></div></div>'
            + chips + (by_day(rows, tip_card) or "<p>The first tips arrive with the next edition.</p>")
            + '<p class="ivx-end">New tips are added with the top news each day. Look for the <i class="ivt">Interview tip</i> mark on Home and in Topics.</p>')
    write_page("interview.html", "Interview tips from the news · newsploit",
               "Short answers you can use when an interviewer asks about a recent cyber attack, from every newsploit edition.",
               body, '<script src="assets/topics.js"></script>')


def build_topics_and_feed():
    items = all_items()
    groups = {}
    for d, s, i, x in items:
        groups.setdefault(topic_of(x), []).append((d, s, i, x))
    build_topics(groups)
    build_interview(items)
    now = format_datetime(dt.datetime.now(dt.timezone.utc))
    entries = []
    for d, s, i, x in items[:60]:
        url = f"{SITE}editions/{d['date']}/n/{s['id']}-{i}/"
        when = format_datetime(dt.datetime.fromisoformat(d["date"] + "T06:35:00+05:30"))
        desc = (x.get("simple") or x.get("sum") or "") + f" (Summary of reporting by {s['name']}.)"
        entries.append(f"<item><title>{esc(x['t'])}</title><link>{url}</link><guid isPermaLink=\"true\">{url}</guid>"
                       f"<pubDate>{when}</pubDate><category>{esc(TOPIC_NAMES[topic_of(x)])}</category>"
                       f"<description>{esc(desc)}</description></item>")
    feed = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>'
            f"<title>newsploit</title><link>{SITE}</link><description>{esc(AUDIENCE)}</description>"
            f"<language>en</language><lastBuildDate>{now}</lastBuildDate>" + "".join(entries) + "</channel></rss>\n")
    (ROOT / "feed.xml").write_text(feed)
    return len(items)
