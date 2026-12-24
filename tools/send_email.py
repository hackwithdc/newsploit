#!/usr/bin/env python3
"""Write (and optionally send) the daily newsploit email for an edition.

    python3 tools/send_email.py 2026-12-21            # print the email (nothing is sent)
    python3 tools/send_email.py 2026-12-21 --send     # send it through Buttondown
    python3 tools/send_email.py 2026-12-21 --draft    # save it as a Buttondown draft only

Sending needs the BUTTONDOWN_API_KEY environment variable. In GitHub it comes from the
repository secret of the same name (see .github/workflows/email.yml).
"""
import datetime as dt
import html
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://hackwithdc.github.io/newsploit/"
MON = {m: i for i, m in enumerate("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(), 1)}
ROUND = re.compile(r"^(Also|Other|Earlier|Internet Storm Center)")
LEARN = {"nist", "enisa", "iapp", "dd", "dbir"}
MUST = re.compile(r"exploit|under attack|breach|hacker|\bhack\b|zero-day|ransomware|hijack|cyberattack|stole|theft"
                  r"|compromis|\battacks?\b|malware|backdoor|infostealer|fined", re.I)


def age(d_str, ed):
    """Days between the story date and the edition (same rule as the web page)."""
    best = None
    for dd, mm in re.findall(r"(\d{1,2}) ([A-Z][a-z]{2})", d_str):
        if mm not in MON:
            continue
        t = dt.date(ed.year, MON[mm], int(dd))
        if t > ed + dt.timedelta(days=1):
            t = dt.date(ed.year - 1, MON[mm], int(dd))
        best = t if best is None or t > best else best
    return None if best is None else (ed - best).days


def priority(x, sid):
    if x.get("pri"):
        return x["pri"]
    if sid in LEARN or (sid == "certin" and not re.search("vulnerabilit", x["t"], re.I)):
        return "learn"
    return "must" if MUST.search(x["t"]) else "worth"


def _compose(d):
    ed = dt.date.fromisoformat(d["date"])
    url = f"{SITE}editions/{d['date']}/"
    f = d["front"]
    real = [(s, x) for s in d["sources"] for x in s["st"] if not ROUND.match(x["t"])]
    hot = [(s, x) for s, x in real if priority(x, s["id"]) == "must" and (age(x["d"], ed) or 0) <= 3]
    # take one story per source in turn, so the list is not all from one site
    by_src = {}
    for s, x in hot:
        by_src.setdefault(s["id"], []).append((s, x))
    top = []
    while len(top) < 8 and any(by_src.values()):
        for k in list(by_src):
            if by_src[k] and len(top) < 8:
                top.append(by_src[k].pop(0))

    return render_html(d, url, f, real, top), None


def esc(s):
    return html.escape(str(s or ""), quote=True)


SERIF = "Georgia,'Times New Roman',serif"
SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"
INK, BODY, SOFT, RED, LINE, TINT = "#111418", "#2b3138", "#5f6873", "#c8102e", "#e2e5e9", "#fdecef"


def render_html(d, url, f, real, top):
    """The daily email as HTML with inline styles, in the site's Newsroom look.
    Tables and inline styles only, because many mail apps ignore style sheets."""
    p = lambda txt, extra="": f'<p style="margin:0 0 14px;font:16px/1.6 {SANS};color:{BODY};{extra}">{txt}</p>'
    h2 = lambda txt: (f'<h2 style="margin:34px 0 14px;padding-top:14px;border-top:2px solid {INK};'
                      f'font:700 13px/1.3 {SANS};letter-spacing:.08em;text-transform:uppercase;color:{INK}">{txt}</h2>')
    out = [f'<div style="background:#f4f5f7;padding:0;margin:0">',
           f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-top:6px solid {RED}">',
           '<tr><td style="padding:26px 26px 8px">',
           f'<a href="{SITE}" style="text-decoration:none"><img src="{SITE}assets/logo-96.png" width="32" height="32" alt="" style="vertical-align:middle;border:0">'
           f'<span style="vertical-align:middle;margin-left:8px;font:800 24px {SANS};color:{INK}">news<span style="color:{RED}">ploit</span></span></a>',
           f'<p style="margin:10px 0 0;font:13px/1.5 {SANS};color:{SOFT}">{esc(d["day"])} · {len(real)} news items from {len(d["sources"])} sources, each one explained</p>',
           '</td></tr><tr><td style="padding:14px 26px 0">',
           f'<p style="margin:10px 0 8px;font:700 12px/1.4 {SANS};letter-spacing:.08em;text-transform:uppercase;color:{RED}">{esc(f.get("kicker") or "Lead news")}</p>',
           f'<h1 style="margin:0 0 12px;font:700 28px/1.22 {SERIF};color:{INK}">{esc(f["headline"])}</h1>',
           p(esc(f["dek"]))]
    if f.get("simple"):
        out.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 18px"><tr>'
                   f'<td style="background:{TINT};border-left:4px solid {RED};border-radius:6px;padding:14px 16px">'
                   f'<p style="margin:0 0 6px;font:700 11.5px {SANS};letter-spacing:.08em;text-transform:uppercase;color:{RED}">In simple words</p>'
                   f'<p style="margin:0;font:16px/1.6 {SANS};color:{INK}">{esc(f["simple"])}</p></td></tr></table>')
    out.append(f'<a href="{url}" style="display:inline-block;background:{RED};color:#ffffff;text-decoration:none;'
               f'font:700 15px {SANS};padding:12px 20px;border-radius:8px">Read today\'s edition</a>')
    out.append(h2("Do this today"))
    for i, (a, b, *_) in enumerate(f["todo"], 1):
        out.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr>'
                   f'<td width="30" valign="top" style="font:700 15px {SANS};color:{RED};padding-top:1px">{i}.</td>'
                   f'<td style="font:15.5px/1.55 {SANS};color:{BODY}"><b style="color:{INK}">{esc(a)}.</b> {esc(b)}</td></tr></table>')
    if top:
        out.append(h2("Must know"))
        for s, x in top:
            out.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 14px;border-bottom:1px solid {LINE}"><tr>'
                       f'<td style="padding:0 0 12px"><p style="margin:0 0 3px;font:700 11px {SANS};letter-spacing:.07em;text-transform:uppercase;color:{SOFT}">{esc(s.get("short") or s["name"])} · {esc(x.get("d"))}</p>'
                       f'<a href="{url}#{s["id"]}" style="font:700 17px/1.35 {SERIF};color:{INK};text-decoration:none">{esc(x["t"])}</a>'
                       + (f'<p style="margin:5px 0 0;font:14.5px/1.55 {SANS};color:{BODY}">{esc(x.get("simple"))}</p>' if x.get("simple") else "")
                       + '</td></tr></table>')
    out.append(h2("Read by source"))
    rows = []
    for s in d["sources"]:
        n = len([x for x in s["st"] if not ROUND.match(x["t"])])
        what = (f"{len(s['kevt'])} exploited flaws" if s.get("kevt") else "annual report" if s.get("dbir")
                else f"{n} news item{'s' if n != 1 else ''}")
        rows.append(f'<a href="{url}#{s["id"]}" style="color:{INK};text-decoration:none;font-weight:600">{esc(s["name"])}</a>'
                    f' <span style="color:{SOFT}">· {what}</span>')
    half = (len(rows) + 1) // 2
    cell = lambda r: "".join(f'<p style="margin:0 0 8px;font:14px/1.45 {SANS}">{x}</p>' for x in r)
    out.append(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
               f'<td valign="top" width="50%" style="padding-right:10px">{cell(rows[:half])}</td>'
               f'<td valign="top" width="50%">{cell(rows[half:])}</td></tr></table>')
    out.append(f'</td></tr><tr><td style="padding:26px;border-top:1px solid {LINE};margin-top:20px">'
               f'<p style="margin:0 0 8px;font:13px/1.6 {SANS};color:{SOFT}">Every news item links to its original source. '
               f'The simple explanations and GRC lessons are newsploit\'s own and are not legal advice.</p>'
               f'<p style="margin:0;font:13px/1.6 {SANS};color:{SOFT}"><a href="{SITE}" style="color:{SOFT}">Website</a> · '
               f'<a href="{SITE}start.html" style="color:{SOFT}">New to security news? Start here</a> · '
               f'<a href="{SITE}method.html" style="color:{SOFT}">How we make newsploit</a></p>'
               '</td></tr></table></div>')
    return "\n".join(out)


def compose_old_subject(d):
    ed = dt.date.fromisoformat(d["date"])
    return f"newsploit, {ed.strftime('%-d %B')}: {d['front']['headline']}"


def send(subject, body, status):
    key = os.environ.get("BUTTONDOWN_API_KEY")
    if not key:
        sys.exit("BUTTONDOWN_API_KEY is not set")
    req = urllib.request.Request(
        "https://api.buttondown.com/v1/emails",
        data=json.dumps({"subject": subject, "body": body, "status": status}).encode(),
        headers={"Authorization": f"Token {key}", "Content-Type": "application/json",
                 "X-Buttondown-Live-Dangerously": "true"},
        method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            res = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"Buttondown refused the email: HTTP {e.code}: {e.read().decode(errors='replace')[:500]}")
    print(f"Buttondown accepted the email ({status}): id {res.get('id')}")


def compose(d):
    body, _ = _compose(d)
    return compose_old_subject(d), "<!-- buttondown-editor-mode: fancy -->\n" + body


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    d = json.loads((ROOT / "editions" / args[0] / "edition.json").read_text())
    subject, body = compose(d)
    if "--send" in argv:
        send(subject, body, "about_to_send")
    elif "--draft" in argv:
        send(subject, body, "draft")
    elif "--html" in argv:
        out = argv[argv.index("--html") + 1]
        Path(out).write_text(f"<!DOCTYPE html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>{html.escape(subject)}</title></head><body style='margin:0;background:#f4f5f7'>{body}</body></html>")
        print("Subject:", subject, "\nwrote", out)
    else:
        print("Subject:", subject, "\n")
        print(body)


if __name__ == "__main__":
    main(sys.argv[1:])
