<p align="center">
  <a href="https://hackwithdc.github.io/newsploit/"><img src="assets/banner.svg" alt="newsploit: daily cyber security news, explained" width="100%"></a>
</p>

<p align="center">
  <a href="https://hackwithdc.github.io/newsploit/"><img alt="Read today's edition" src="https://img.shields.io/badge/read-today's%20edition-d7261e?style=for-the-badge"></a>
  <a href="https://hackwithdc.github.io/newsploit/subscribe.html"><img alt="Subscribe free" src="https://img.shields.io/badge/subscribe-free-111111?style=for-the-badge"></a>
  <a href="https://hackwithdc.github.io/newsploit/archive.html"><img alt="Archive" src="https://img.shields.io/badge/editions-6-555555?style=for-the-badge"></a>
</p>

<p align="center"><b>Latest edition:</b> <a href="https://hackwithdc.github.io/newsploit/editions/2026-12-27/">Sunday, 27 December 2026</a></p>

---

## What is newsploit?

**newsploit** is a free daily cyber security newspaper for students and people starting in security or GRC. It reads 13 trusted sources and explains each news item in simple words, so you learn something instead of only skimming headlines.

<a href="https://hackwithdc.github.io/newsploit/"><img src="assets/readme/home.png" alt="The newsploit home page: today's briefing, a world map of the news, and the list of sources" width="100%"></a>

Each news item gives you:

| | |
|---|---|
| **In simple words** | A short explanation with no jargon, for complete beginners. |
| **What happened** | The facts as the source reported them, with a link to the original article. |
| **Technical terms** | Words like CVE, RCE and web shell explained, plus a growing glossary. |
| **The GRC lesson** | What it means for governance, risk and compliance: which control failed and which rule or framework applies. |
| **Who is involved** | The people, companies, products and threat groups in the news. |

## What you can do on the site

- **[Read today's briefing](https://hackwithdc.github.io/newsploit/):** the top news of the day, one card at a time, with a short quiz at the end.
- **Read by country:** tap a country on the news map to see what happened there.
- **[Browse by topic](https://hackwithdc.github.io/newsploit/topics.html):** ransomware, data breaches, phishing, malware and more.
- **[Prepare for interviews](https://hackwithdc.github.io/newsploit/interview.html):** short answers about recent attacks that you can say in your own words.
- **[Start from zero](https://hackwithdc.github.io/newsploit/start.html):** the basics, for anyone new to security news.

## The 13 sources

| News | Government and standards | Deep dives |
|---|---|---|
| [The Hacker News](https://thehackernews.com/) | [CISA KEV catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) | [Krebs on Security](https://krebsonsecurity.com/) |
| [BleepingComputer](https://www.bleepingcomputer.com/) | [NIST CSRC](https://csrc.nist.gov/news) | [Darknet Diaries](https://darknetdiaries.com/) |
| [Dark Reading](https://www.darkreading.com/) | [ENISA](https://www.enisa.europa.eu/news) | [Risky Business](https://risky.biz/) |
| [SANS NewsBites](https://www.sans.org/newsletters/newsbites/) | [CERT-In advisories](https://www.cert-in.org.in/) | [Verizon DBIR](https://www.verizon.com/business/resources/reports/dbir/) |
| | [IAPP](https://iapp.org/news/) | |

## Get it every morning

- **Read online:** [hackwithdc.github.io/newsploit](https://hackwithdc.github.io/newsploit/)
- **By email:** [subscribe free](https://hackwithdc.github.io/newsploit/subscribe.html). One email a day, unsubscribe any time.
- **Past editions:** [the archive](https://hackwithdc.github.io/newsploit/archive.html)
- **How it's made and checked:** [how we work](https://hackwithdc.github.io/newsploit/method.html)

## Who it's for

Students, people starting in security or GRC, and anyone who wants to understand cyber news, not just scroll past it.

## How it's made

Each edition is researched and written with AI help from the original sources, then approved by the editor before it is published here and sent by email. Every news item links to its original article.

It is a plain static site with no framework:

- **Python** builds every page from one JSON file per edition (`tools/build.py`).
- **HTML, CSS and JavaScript** run the site. Read marks, notes and quiz scores stay in your browser.
- **GitHub Actions** sends the daily email when an edition is merged, and **GitHub Pages** hosts the site.

```
editions/YYYY-MM-DD/     one folder per edition: edition.json (the source data),
                         index.html (built page) and daily-edition.json (plain export)
data/editions.json       the list of every edition
tools/build.py           builds the pages from edition.json
tools/EDITION_GUIDE.md   checklist and data format for making an edition
assets/                  styles, scripts and images
index.html               always the latest edition
topics.html              news by topic
interview.html           interview tips from the news
start.html               the basics for beginners
archive.html             every past edition
subscribe.html           email signup
method.html              how editions are made, labelled and corrected
```

## About

Created and edited by **Diya Chaudhary** ([hackwithdc](https://github.com/hackwithdc)), an eJPT-certified Python programmer and aspiring penetration tester. Say hello on [LinkedIn](https://www.linkedin.com/in/diya-chaudhary/) or [Instagram](https://www.instagram.com/hackwithdc/).

Sister project: [nistcsfhub](https://github.com/hackwithdc/nistcsfhub), a free course on the NIST Cybersecurity Framework 2.0.

Found a mistake, or want a source added? [Open an issue](https://github.com/hackwithdc/newsploit/issues).

## License

Site code: [MIT](LICENSE). Edition text: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), free to share with credit for non-commercial use.

<sub>newsploit summarises and links to public reporting. All original articles belong to their publishers. Nothing here is legal or professional advice.</sub>
