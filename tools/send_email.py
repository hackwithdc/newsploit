#!/usr/bin/env python3
"""Write (and optionally send) the daily newsploit email for an edition.

    python3 tools/send_email.py 2026-12-21            # print the email (nothing is sent)
    python3 tools/send_email.py 2026-12-21 --send     # send it through Buttondown
    python3 tools/send_email.py 2026-12-21 --draft    # save it as a Buttondown draft only

Sending needs the BUTTONDOWN_API_KEY environment variable. In GitHub it comes from the
repository secret of the same name (see .github/workflows/email.yml).
"""
import datetime as dt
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


def compose(d):
    ed = dt.date.fromisoformat(d["date"])
    url = f"{SITE}editions/{d['date']}/"
    f = d["front"]
    sys.path.insert(0, str(ROOT / "tools"))
    from build import mark_repeats
    mark_repeats(d)
    real = [(s, x) for s in d["sources"] for x in s["st"]
            if not ROUND.match(x["t"]) and (x.get("update") or not x.get("seen"))]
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

    lines = [f"**{d['day']}** · {len(real)} news items from {len(d['sources'])} sources, each one explained.", "",
             f"## {f['headline']}", "", f["dek"], "", f"[Read the lead news and the full edition]({url})", "",
             "## What to do today", ""]
    lines += [f"- **{a}.** {b}" for a, b, *_ in f["todo"]]
    if top:
        lines += ["", "## Must know, and new", ""]
        lines += [f"- {x['t']} (original reporting: [{s.get('short') or s['name']}]({x['u']}))" for s, x in top]
    lines += ["", "## Read by source", ""]
    for s in d["sources"]:
        n = len([x for x in s["st"] if not ROUND.match(x["t"])])
        what = (f"{len(s['kevt'])} exploited vulnerabilities listed" if s.get("kevt")
                else "the annual breach report" if s.get("dbir")
                else f"{n} {'news item' if n == 1 else 'news items'}")
        lines.append(f"- [{s['name']}]({url}#{s['id']}): {what}")
    lines += ["", "newsploit writes short summaries, with AI help, of reporting by the sources above. The reporting "
              "belongs to them, and every news item links to the original. Terms explained and GRC lessons are "
              "newsploit's own and are not legal advice. [How we make newsploit](" + SITE + "method.html)"]
    subject = f"newsploit, {ed.strftime('%-d %B')}: {f['headline']}"
    return subject, "\n".join(lines) + "\n"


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
    return res.get("id")


def send_test(subject, body, to):
    """Save the email as a draft, then send that draft to one address only (not to subscribers)."""
    if not to or "@" not in to:
        sys.exit("TEST_EMAIL_TO is not set")
    eid = send(subject, body, "draft")
    key = os.environ["BUTTONDOWN_API_KEY"]
    req = urllib.request.Request(
        f"https://api.buttondown.com/v1/emails/{eid}/send-draft",
        data=json.dumps({"recipients": [to]}).encode(),
        headers={"Authorization": f"Token {key}", "Content-Type": "application/json"},
        method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Buttondown refused the test send: HTTP {e.code}: {e.read().decode(errors='replace')[:500]}")
    print(f"Buttondown sent draft {eid} as a test to 1 address (not to subscribers)")


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    d = json.loads((ROOT / "editions" / args[0] / "edition.json").read_text())
    subject, body = compose(d)
    if "--send" in argv:
        send(subject, body, "about_to_send")
    elif "--test" in argv:
        send_test(subject, body, os.environ.get("TEST_EMAIL_TO", ""))
    elif "--draft" in argv:
        send(subject, body, "draft")
    else:
        print("Subject:", subject, "\n")
        print(body)


if __name__ == "__main__":
    main(sys.argv[1:])
