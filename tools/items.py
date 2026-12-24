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
LOCAL = ["index.html", "start.html", "archive.html", "about.html", "method.html", "subscribe.html", "topics.html"]
AUDIENCE = "Cyber news you can learn from, for students and people starting in security or GRC."

# Topics, matched against the headline first, then the summary. First match wins.
TOPICS = [
    ("ransomware", "Ransomware", r"ransomware|extortion|encrypt(ed|s) files"),
    ("vulnerability", "Flaws and patches", r"zero-day|0-day|\bcve-|vulnerab|\bflaw|\bbug\b|patch|exploit"),
    ("breach", "Data breaches", r"breach|leak|exposed|stolen data|data theft|records"),
    ("phishing", "Phishing and scams", r"phish|scam|fake|social engineering|impersonat|pig butchering"),
    ("malware", "Malware", r"malware|stealer|trojan|backdoor|botnet|spyware|worm|loader|rat\b"),
    ("identity", "Stolen access", r"credential|password|secret|token|account takeover|mfa|login|key"),
    ("policy", "Law, policy and privacy", r"law|regulat|fine[sd]?\b|privacy|gdpr|act\b|court|indict|arrest|sanction|policy|nist|enisa|standard"),
    ("ai", "AI", r"\bai\b|artificial intelligence|llm|agent|chatbot"),
]
TOPIC_NAMES = {k: n for k, n, _ in TOPICS} | {"other": "Other news"}


def topic_of(x):
    for field in ("t", "sum"):
        text = re.sub(r"<[^>]+>", " ", x.get(field) or "")
        for k, _, rx in TOPICS:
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
        parts.append(f'<section class="rd-s rd-iv"><h5>How to explain this in an interview</h5><p>{esc(x["interview"])}</p></section>')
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


def build_topics_and_feed():
    items = all_items()
    groups = {}
    for d, s, i, x in items:
        groups.setdefault(topic_of(x), []).append((d, s, i, x))
    order = [k for k, _, _ in TOPICS] + ["other"]
    chips = "".join(f'<a href="#{k}">{esc(TOPIC_NAMES[k])} <b>{len(groups[k])}</b></a>' for k in order if k in groups)
    secs = []
    for k in order:
        if k not in groups:
            continue
        lis = "".join(
            f'<li><a href="editions/{d["date"]}/n/{s["id"]}-{i}/"><em>{esc(s.get("short") or s["name"])} · {esc(d["date"])}</em>'
            f'<strong>{esc(x["t"])}</strong><span>{esc(x.get("simple") or x.get("sum"))}</span></a></li>'
            for d, s, i, x in groups[k][:40])
        secs.append(f'<section class="tp" id="{k}"><h2>{esc(TOPIC_NAMES[k])}</h2><ul class="tp-l">{lis}</ul></section>')
    body = (' class="w wide st-page topics-page"><p class="kicker">Topics</p><h1>Browse the news by topic</h1>'
            f'<p class="lede">{AUDIENCE} Every news item from every edition, sorted by what kind of attack or change it is. '
            'Follow along in a news reader app with the <a href="feed.xml">RSS feed</a>.</p>'
            f'<nav class="tp-chips" aria-label="Topics">{chips}</nav>' + "".join(secs))
    page = shell("", "Browse the news by topic · newsploit",
                                            "Every newsploit news item, sorted by topic: ransomware, data breaches, flaws, phishing and more.",
                                            SITE + "topics.html", SITE + "assets/og.png", body)
    (ROOT / "topics.html").write_text(page.replace('<a href="topics.html">Topics</a>', '<a href="topics.html" aria-current="page">Topics</a>', 1))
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
