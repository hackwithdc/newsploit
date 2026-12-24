#!/usr/bin/env python3
"""Draw the link-preview pictures (1200 x 630 PNG) that WhatsApp, Instagram, LinkedIn
and X show when someone shares newsploit.

    python3 tools/og.py                 # the site-wide card, assets/og.png
    python3 tools/og.py 2026-12-24      # that edition's card, editions/<date>/og.png

build.py calls both, so new editions get their card automatically.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
F = ROOT / "tools" / "fonts"
W, H = 1200, 630
INK, SOFT, RED, BLUE, PAPER, LINE = "#111418", "#5f6873", "#c8102e", "#1f5aa6", "#ffffff", "#e2e5e9"
ROUND = re.compile(r"^(Also|Other|Earlier|Internet Storm Center)")


def font(name, size):
    return ImageFont.truetype(str(F / name), size)


def wrap(draw, text, fnt, width, max_lines):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        while draw.textlength(lines[-1] + "…", font=fnt) > width:
            lines[-1] = lines[-1].rsplit(" ", 1)[0]
        lines[-1] += "…"
    return lines


def base():
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 10], fill=RED)
    logo = Image.open(ROOT / "tools" / "logo-256.png").convert("RGBA").resize((64, 64), Image.LANCZOS)
    im.paste(logo, (64, 52), logo)
    fb = font("Inter-ExtraBold.ttf", 44)
    d.text((140, 60), "news", font=fb, fill=INK)
    d.text((140 + d.textlength("news", font=fb), 60), "ploit", font=fb, fill=RED)
    return im, d


def footer(d, left):
    d.line([64, H - 86, W - 64, H - 86], fill=LINE, width=2)
    fm = font("Inter-Medium.ttf", 24)
    d.text((64, H - 66), left, font=fm, fill=SOFT)
    t = "hackwithdc.github.io/newsploit"
    d.text((W - 64 - d.textlength(t, font=fm), H - 66), t, font=fm, fill=SOFT)


def site_card(out):
    im, d = base()
    fs = font("SourceSerif4-Bold.ttf", 66)
    y = 170
    for line in ["Daily cyber security news,", "explained in simple words."]:
        d.text((64, y), line, font=fs, fill=INK)
        y += 80
    fm = font("Inter-Medium.ttf", 28)
    d.text((64, y + 22), "13 trusted sources, read every morning. Every news item explained:", font=fm, fill=SOFT)
    d.text((64, y + 60), "what happened, the terms, the people and what to do.", font=fm, fill=SOFT)
    footer(d, "Free · one email a day")
    im.save(out)


def edition_card(date, out):
    ed = json.loads((ROOT / "editions" / date / "edition.json").read_text())
    f = ed["front"]
    n = sum(1 for s in ed["sources"] for x in s["st"] if not ROUND.match(x["t"]))
    im, d = base()
    # right-hand block, like the big fact covers on the site
    bx = 820
    d.rounded_rectangle([bx, 150, W - 64, 520], radius=22, fill=RED)
    fk = font("Inter-Bold.ttf", 20)
    d.text((bx + 34, 182), "TODAY'S EDITION", font=fk, fill="#ffd9df")
    d.line([bx + 34, 212, bx + 34 + d.textlength("TODAY'S EDITION", font=fk), 212], fill="#ffd9df", width=3)
    fn = font("SourceSerif4-Bold.ttf", 120)
    d.text((bx + 30, 268), str(n), font=fn, fill="#ffffff")
    fm = font("Inter-Bold.ttf", 28)
    d.text((bx + 36, 410), "news items", font=fm, fill="#ffffff")
    d.text((bx + 36, 446), f"from {len(ed['sources'])} sources", font=fm, fill="#ffffff")
    # left: date, kicker, headline
    fd = font("Inter-Bold.ttf", 22)
    d.text((64, 156), ed["day"].upper(), font=fd, fill=RED)
    fs = font("SourceSerif4-Bold.ttf", 52)
    y = 200
    for line in wrap(d, f["headline"], fs, bx - 64 - 48, 5):
        d.text((64, y), line, font=fs, fill=INK)
        y += 62
    footer(d, "Explained in simple words · free daily email")
    im.save(out)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        edition_card(sys.argv[1], ROOT / "editions" / sys.argv[1] / "og.png")
    else:
        site_card(ROOT / "assets" / "og.png")

