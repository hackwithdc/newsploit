#!/usr/bin/env python3
"""Build newsploit pages from an edition data file.

Usage:
    python3 tools/build.py                 # build the newest edition
    python3 tools/build.py 2026-12-21      # build one edition
    python3 tools/build.py --check DATE    # only validate the data file

Input:  editions/<DATE>/edition.json   (the one file a daily run writes)
Output: editions/<DATE>/index.html     (the edition page)
        editions/<DATE>/daily-edition.json (plain export of the same edition)
        index.html                     (copy of the newest edition)
        data/editions.json, archive.html, README.md (edition list and links)
"""
import datetime as dt
import hashlib
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

import people

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "tools" / "template.html"
SITE_PAGES = ["index.html", "start.html", "archive.html", "about.html", "method.html", "subscribe.html", "topics.html", "interview.html"]
ASSET_RE = re.compile(r'(assets/[\w.-]+\.(?:css|js|json))(?:\?v=[0-9a-f]+)?"')
PRI = {"must", "worth", "learn"}
ROUND = re.compile(r"^(Also|Other|Earlier|Internet Storm Center)")
APPS = json.loads((ROOT / "data" / "apps.json").read_text())
APP_IDS = {a["id"] for a in APPS}
LEARN = {"nist", "enisa", "iapp", "dd", "dbir"}
MUST = re.compile(r"exploit|under attack|breach|hacker|\bhack\b|zero-day|ransomware|hijack|cyberattack|stole|theft|compromis|\battacks?\b|malware|backdoor|infostealer|fined", re.I)


def priority(sid, x):
    """Same rule the page uses to label news: must, worth or learn."""
    if x.get("pri") in PRI:
        return x["pri"]
    if sid in LEARN or (sid == "certin" and not re.search("vulnerabilit", x["t"], re.I)):
        return "learn"
    return "must" if MUST.search(x["t"]) else "worth"


def fail(msg):
    sys.exit(f"edition check failed: {msg}")


class _Allowed(HTMLParser):
    """Collects any tag, attribute or link outside the short list that a news body may use."""
    TAGS = {"p", "h4", "b", "strong", "i", "em", "code", "ul", "ol", "li", "br", "a"}

    def __init__(self, layout):
        super().__init__()
        self.bad, self.layout = [], layout

    def handle_starttag(self, tag, attrs):
        if self.layout and tag == "div" and {k for k, _ in attrs} <= {"class", "style"}:
            return
        if tag not in self.TAGS:
            self.bad.append(f"<{tag}>")
        for k, v in attrs:
            if tag != "a" or k not in ("href", "target", "rel") or (k == "href" and not re.match(r"https?://", v or "")):
                self.bad.append(f"<{tag} {k}>")

    def handle_decl(self, decl):
        self.bad.append("<!")

    unknown_decl = handle_pi = handle_comment = handle_decl


def unsafe_html(text, layout=False):
    """The news text is drafted from outside pages, so it must not carry scripts or event handlers."""
    p = _Allowed(layout)
    p.feed(text)
    p.close()
    if re.search(r"<[a-zA-Z/!?][^>]*$", text):
        p.bad.append("an unfinished tag")
    return ", ".join(p.bad)


def validate(d):
    for k in ["date", "day", "read_on", "front", "sources", "glossary"]:
        if k not in d:
            fail(f"missing top-level field '{k}'")
    try:
        day = dt.date.fromisoformat(d["date"])
    except ValueError:
        fail("date must be YYYY-MM-DD")
    if day.strftime("%A, %-d %B %Y") != d["day"]:
        fail(f"day should be '{day.strftime('%A, %-d %B %Y')}'")
    f = d["front"]
    for k in ["kicker", "headline", "dek", "todo"]:
        if not f.get(k):
            fail(f"front.{k} is empty")
    if not all(isinstance(t, list) and len(t) in (2, 3) for t in f["todo"]):
        fail("front.todo items must be [title, text] or [title, text, [links]]")
    if f.get("timeline"):
        if not all(isinstance(t, list) and len(t) == 2 for t in f["timeline"].get("items", [])):
            fail("front.timeline.items must be [when, text]")
    ids = [s.get("id") for s in d["sources"]]
    if len(set(ids)) != len(ids):
        fail("source ids must be unique")
    for t in f["todo"]:
        for ref in (t[2] if len(t) == 3 else []):
            sid, _, ix = ref.partition("-")
            src = next((s for s in d["sources"] if s.get("id") == sid), None)
            if not src or (ix and not (ix.isdigit() and int(ix) < len(src["st"]))):
                fail(f"front.todo link '{ref}' does not match a source or news item")
    for rid in f.get("read_on", []):
        if rid not in ids:
            fail(f"front.read_on names unknown source '{rid}'")
    for s in d["sources"]:
        for k in ["id", "name", "url", "kind", "span", "intro", "st"]:
            if k not in s:
                fail(f"source {s.get('id')} is missing '{k}'")
        if s.get("kevt") is not None:
            if not all(len(r) == 5 for r in s["kevt"]):
                fail("kevt rows must be [added, cve, product, weakness, due]")
            for k in ["kevx", "kevg"]:
                if not s.get(k):
                    fail(f"source {s['id']} has kevt but no {k}")
        for i, x in enumerate(s["st"]):
            where = f"{s['id']} story {i + 1}"
            for k in ["d", "t", "u", "by", "sum", "body", "who", "grc"]:
                if not x.get(k):
                    fail(f"{where} is missing '{k}'")
            if not re.match(r"https?://", x["u"]):
                fail(f"{where} has a bad link")
            if not isinstance(x["body"], list) or not all(isinstance(b, str) for b in x["body"]):
                fail(f"{where}: body must be a list of HTML strings")
            for b in x["body"]:
                bad = unsafe_html(b)
                if bad:
                    fail(f"{where}: body has HTML that is not allowed: {bad}")
            if x.get("pri") and x["pri"] not in PRI:
                fail(f"{where}: pri must be one of {sorted(PRI)}")
            if x.get("apps"):
                if not isinstance(x["apps"], list) or not set(x["apps"]) <= APP_IDS:
                    fail(f"{where}: apps must be a list of ids from data/apps.json")
                for k in ["app_do", "simple"]:
                    if not x.get(k):
                        fail(f"{where} has apps but no '{k}'")
            g = x.get("guess")
            if g is not None and not (isinstance(g, dict) and g.get("q") and isinstance(g.get("o"), list) and len(g["o"]) in (2, 3)
                                      and g.get("a") in range(len(g["o"])) and x.get("simple")):
                fail(f"{where}: guess must be {{q, o: [2 or 3 answers], a: index}} and the item needs 'simple'")
            bad = people.problem(x)
            if bad:
                fail(f"{where}: {bad}")
            for t in x.get("terms", []):
                if not (isinstance(t, list) and len(t) == 2):
                    fail(f"{where}: terms must be [term, definition]")
    world = {c["n"] for c in json.loads((ROOT / "assets" / "world.json").read_text())["c"]}
    news_ids = {f"{s['id']}-{i}" for s in d["sources"] for i in range(len(s["st"]))}
    for l in d.get("links", []):
        for k in ["from", "to"]:
            if l.get(k) not in world:
                fail(f"links: '{l.get(k)}' is not a country name in assets/world.json")
        if l.get("rid") not in news_ids:
            fail(f"links: rid '{l.get('rid')}' does not match a news item")
    if not all(isinstance(g, list) and len(g) == 2 for g in d["glossary"]):
        fail("glossary items must be [term, definition]")
    for name, text, layout in [("dbir_html", d.get("dbir_html"), True)] + [(f"source {s['id']}: kevx", s.get("kevx"), False) for s in d["sources"]]:
        bad = unsafe_html(text or "", layout)
        if bad:
            fail(f"{name} has HTML that is not allowed: {bad}")
    if any(s.get("dbir") for s in d["sources"]) and not d.get("dbir_html"):
        fail("a source has dbir:true but dbir_html is empty")


def text(h):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h))).strip()


def export(d):
    out = {
        "publication": "newsploit",
        "date": d["date"],
        "day": d["day"],
        "lead": {"headline": d["front"]["headline"], "summary": d["front"]["dek"]},
        "sources_reviewed": len(d["sources"]),
        "sources": [],
        "glossary": [{"term": a, "definition": b} for a, b in d["glossary"]],
    }
    for s in d["sources"]:
        o = {k2: s[k1] for k1, k2 in [("id", "id"), ("name", "name"), ("url", "url"),
                                      ("kind", "kind"), ("span", "coverage"), ("intro", "intro")]}
        o["stories"] = [{
            "date": x["d"], "headline": x["t"], "original_url": x["u"], "author": x["by"],
            "summary": x["sum"], "in_simple_words": x.get("simple", ""), "details": text(" ".join(x["body"])),
            "key_terms": [{"term": a, "definition": b} for a, b in x.get("terms", [])],
            "people_or_groups": x["who"], "compliance_lesson": x["grc"],
        } for x in s["st"]]
        if s.get("kevt"):
            o["kev_added"] = [dict(zip(["added", "cve", "product", "weakness", "due"], r)) for r in s["kevt"]]
        out["sources"].append(o)
    return out


def asset_version():
    """Short hash of the shared assets, added to their links so browsers fetch new copies after a change."""
    h = hashlib.sha1()
    for f in sorted((ROOT / "assets").glob("*")):
        if f.suffix in (".css", ".js", ".json"):
            h.update(f.read_bytes())
    return h.hexdigest()[:8]


def bust(page, v):
    return ASSET_RE.sub(lambda m: f'{m.group(1)}?v={v}"', page)


def bust_site_pages():
    v = asset_version()
    for p in SITE_PAGES[1:]:
        f = ROOT / p
        if f.exists():
            f.write_text(bust(f.read_text(), v))


def mark_repeats(d):
    """Mark news items whose article already ran in an earlier edition.

    An item keeps its place as new news only when it carries an "update" field
    saying what changed since it last ran. Others get "seen": the date it first ran.
    """
    first = {}
    for f in sorted((ROOT / "editions").glob("*/edition.json")):
        date = f.parent.name
        if date >= d["date"]:
            continue
        for s in json.loads(f.read_text())["sources"]:
            for x in s["st"]:
                if x.get("u"):
                    first.setdefault(x["u"].split("#")[0].rstrip("/"), date)
    n = 0
    for s in d["sources"]:
        for x in s["st"]:
            if ROUND.match(x["t"]):
                continue
            seen = first.get((x.get("u") or "").split("#")[0].rstrip("/"))
            x.pop("seen", None)
            if seen:
                x["seen"] = seen
                n += 0 if x.get("update") else 1
    return n


def app_news(d):
    """News tagged with an app, from this edition and earlier ones, newest edition first.

    Each article appears once, unless a later edition carries an "update" to it.
    """
    out, seen, first = [], set(), None
    for f in sorted((ROOT / "editions").glob("*/edition.json")):
        date = f.parent.name
        if date > d["date"]:
            continue
        first = first or date
        day = []
        for s in json.loads(f.read_text())["sources"]:
            for i, x in enumerate(s["st"]):
                key = (x.get("u") or "").split("#")[0].rstrip("/")
                if not x.get("apps") or (key in seen and not x.get("update")):
                    continue
                seen.add(key)
                day.append({"date": date, "sid": s["id"], "ix": i, "d": x["d"], "t": x["t"],
                            "src": s.get("short") or s["name"], "simple": x["simple"],
                            "apps": x["apps"], "do": x["app_do"]})
        out = day + out
    return {"list": APPS, "since": first, "news": out}


def render(d, prefix):
    page = TEMPLATE.read_text()
    d = {**d, "sources": [{**s, "st": [{**{k: v for k, v in x.items() if k != "people"}, "ppl": people.section(x, prefix)}
                                       for x in s["st"]]} for s in d["sources"]]}
    data = json.dumps({**d, "appnews": app_news(d)}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    page = page.replace("/*__DATA__*/null", data, 1)
    day = dt.date.fromisoformat(d["date"])
    page = (page.replace("{{DAY}}", html.escape(d["day"]))
                .replace("{{DAY_PLAIN}}", day.strftime("%A %-d %B %Y"))
                .replace("{{NSRC}}", str(len(d["sources"])))
                .replace("{{DATE}}", d["date"])
                .replace("{{READ_ON}}", html.escape(d["read_on"]))
                .replace("{{ROOT}}", prefix))
    site = "https://hackwithdc.github.io/newsploit/"
    f = d["front"]
    desc = (f.get("simple") or f["dek"]).strip()
    if len(desc) > 200:
        desc = desc[:197].rsplit(" ", 1)[0] + "…"
    page = (page.replace("{{OG_TITLE}}", html.escape(f"{f['headline']} · newsploit, {day.strftime('%-d %B %Y')}"))
                .replace("{{OG_DESC}}", html.escape(desc))
                .replace("{{OG_URL}}", site if not prefix else f"{site}editions/{d['date']}/")
                .replace("{{OG_IMAGE}}", f"{site}editions/{d['date']}/og.png"))
    if prefix:
        for p in SITE_PAGES:
            page = page.replace(f'href="{p}"', f'href="{prefix}{p}"')
    if "{{" in page or "__DATA__" in page:
        fail("template placeholder left unfilled")
    return bust(page, asset_version())


def update_lists(d):
    lst_path = ROOT / "data" / "editions.json"
    lst = json.loads(lst_path.read_text()) if lst_path.exists() else []
    lst = [e for e in lst if e["date"] != d["date"]]
    items = [(s["id"], x) for s in d["sources"] for x in s["st"] if not ROUND.match(x["t"])]
    lst.append({"date": d["date"], "day": d["day"], "headline": d["front"]["headline"],
                "dek": d["front"]["dek"], "url": f"editions/{d['date']}/",
                "news": len(items), "must": sum(1 for sid, x in items if priority(sid, x) == "must"),
                "sources": len(d["sources"]),
                "kev": sum(len(s.get("kevt") or []) for s in d["sources"]),
                "top": [x["t"] for sid, x in items if priority(sid, x) == "must"][:5]})
    lst.sort(key=lambda e: e["date"], reverse=True)
    lst_path.write_text(json.dumps(lst, ensure_ascii=False, indent=2) + "\n")

    items = "".join(f'<li><i>{html.escape(e["day"])}</i><a href="{e["url"]}">{html.escape(e["headline"])}</a></li>'
                    for e in lst)
    arch = ROOT / "archive.html"
    a = arch.read_text()
    a, n = re.subn(r"(<ol class=\"arch\">).*?(</ol>)", lambda m: m.group(1) + items + m.group(2), a, count=1, flags=re.S)
    if n != 1:
        fail("could not find the list in archive.html")
    arch.write_text(a)

    latest = lst[0]
    rd = ROOT / "README.md"
    r = rd.read_text()
    r = re.sub(r"(<b>Latest edition:</b> <a href=\"https://hackwithdc\.github\.io/newsploit/)editions/[^/]+/(\">)[^<]*(</a>)",
               lambda m: f"{m.group(1)}{latest['url']}{m.group(2)}{latest['day']}{m.group(3)}", r)
    r = re.sub(r"<!--editions-->\d+<!--/editions-->", f"<!--editions-->{len(lst)}<!--/editions-->", r)
    rd.write_text(r)
    return lst


def main(argv):
    check_only = "--check" in argv
    args = [a for a in argv if not a.startswith("--")]
    if args:
        date = args[0]
    else:
        found = sorted(p.parent.name for p in (ROOT / "editions").glob("*/edition.json"))
        if not found:
            fail("no editions/*/edition.json found")
        date = found[-1]
    src = ROOT / "editions" / date / "edition.json"
    d = json.loads(src.read_text())
    if d.get("date") != date:
        fail(f"{src} says date {d.get('date')}, folder says {date}")
    validate(d)
    if check_only:
        print(f"{date}: data file is valid")
        bare = [f"{s['id']}-{i}" for s in d["sources"] for i, x in enumerate(s["st"]) if not x.get("people") and not ROUND.match(x["t"])]
        if bare:
            print("note: no 'people' field, so readers can't see how each name relates to the news: " + ", ".join(bare))
        return
    folder = src.parent
    repeats = mark_repeats(d)
    import og
    og.edition_card(date, folder / "og.png")
    if not (ROOT / "assets" / "og.png").exists():
        og.site_card(ROOT / "assets" / "og.png")
    (folder / "index.html").write_text(render(d, "../../"))
    (folder / "daily-edition.json").write_text(json.dumps(export(d), ensure_ascii=False, indent=2) + "\n")
    lst = update_lists(d)
    bust_site_pages()
    import items
    n_items = items.build_items(d)
    n_all = items.build_topics_and_feed()
    if lst[0]["date"] == date:
        (ROOT / "index.html").write_text(render(d, ""))
    stories = sum(len(s["st"]) for s in d["sources"])
    print(f"built {date}: {len(d['sources'])} sources, {stories} news items ({repeats} already ran before); {n_items} item pages; {n_all} items in topics and RSS; {len(lst)} editions in the archive")


if __name__ == "__main__":
    main(sys.argv[1:])
