"""The "People and technology" section at the end of a news item.

Two short lists: who is involved (every name opens to a plain explanation) and
words to know. Used by the edition page (build.py) and the single news pages (items.py).
"""
import html
import json
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SHOWN = 4  # names visible before "Show more"


def _who():
    """The Who's who list from assets/whoswho.js: {lower-case name: [names, kind, what, why]}."""
    src = (ROOT / "assets" / "whoswho.js").read_text()
    rows = json.loads(re.search(r"window\.NP_WHO = (\[\n.*?\n\]);", src, re.S).group(1))
    return {n.lower(): r for r in rows for n in r[0].split("|")}


WHO = _who()


def esc(s):
    return html.escape(str(s or ""), quote=True)


def lookup(name):
    """The Who's who entry for a name, ignoring anything in brackets."""
    key = re.sub(r"\(.*?\)", "", name).strip().lower()
    if key in WHO:
        return WHO[key]
    hits = [n for n in WHO if key.startswith(n + " ")]
    return WHO[max(hits, key=len)] if hits else None


def names(who):
    """Split the plain "who" line into names, leaving commas inside brackets alone."""
    parts = re.split(r"[;,]\s*(?![^()]*\))", (who or "").strip().rstrip("."))
    return [p.strip() for p in parts if p.strip()]


def row(name, kind, line, more, link, prefix):
    body = "".join(f"<p>{esc(p)}</p>" for p in more if p)
    if link:
        body += f'<a href="{prefix}start.html#who={quote(link)}">Breaches and news about {esc(link)}</a>'
    return (f'<details class="pt"><summary><span class="pt-t"><b>{esc(name)}</b><i>{esc(kind)}</i></span>'
            f'<span class="pt-r">{esc(line)}</span></summary><div class="pt-b">{body}</div></details>')


def section(x, prefix):
    rows, also = [], []
    if x.get("people"):
        for p in x["people"]:
            e = lookup(p["n"]) if not p.get("what") else None
            more = [e[2], e[3]] if e else [p["what"]]
            rows.append(row(p["n"], p.get("k") or e[1], p["role"], more, e[0].split("|")[0] if e else "", prefix))
    else:  # editions made before "people" existed: explain the names we know, list the rest
        seen = set()
        for n in names(x.get("who")):
            e = lookup(n)
            if not e:
                also.append(n)
            elif e[0] not in seen:
                seen.add(e[0])
                rows.append(row(n, e[1], e[2], [e[3]], e[0].split("|")[0], prefix))
    out = ""
    if rows:
        cut = SHOWN if len(rows) > SHOWN + 1 else len(rows)
        out += ('<div class="pt-g"><h6>Who is involved</h6><p class="pt-hint">Tap a name to see who or what it is.</p>'
                f'<div class="pt-list">{"".join(rows[:cut])}')
        if rows[cut:]:
            out += (f'<details class="pt-more"><summary>Show {len(rows) - cut} more names</summary>'
                    f'{"".join(rows[cut:])}</details>')
        out += "</div></div>"
    if also:
        label = "Also named" if rows else "Named in this news"
        out += f'<p class="pt-also"><b>{label}:</b> {esc(", ".join(also))}</p>'
    if x.get("terms"):
        out += ('<div class="pt-g"><h6>Words to know</h6><dl class="pt-w">' +
                "".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in x["terms"]) + "</dl></div>")
    return f'<section class="rd-s rd-ppl"><h5>People and technology</h5>{out}</section>' if out else ""


def problem(x):
    """What is wrong with an item's "people" field, or None."""
    for p in x.get("people") or []:
        if not isinstance(p, dict) or not p.get("n") or not p.get("role"):
            return 'people must be a list of {"n": name, "role": part in this news}'
        if p.get("what") and not p.get("k"):
            return f'people "{p["n"]}" has "what" but no "k" (Company, Product, Organisation, Group, Person or Technology)'
        if not p.get("what") and not lookup(p["n"]):
            return f'people "{p["n"]}" is not in assets/whoswho.js: add it there, or give it "k" and "what"'
    return None
