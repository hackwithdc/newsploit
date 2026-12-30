<a href="https://hackwithdc.github.io/newsploit/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.png"><img src="assets/readme/hero-light.png" alt="newsploit: cyber security news you can learn from. 13 trusted sources, every morning, explained in simple words." width="100%"></picture></a>

<p align="center">
  <a href="https://hackwithdc.github.io/newsploit/"><img alt="Read today's edition" src="assets/readme/btn-read.svg" height="46"></a>
  <a href="https://hackwithdc.github.io/newsploit/subscribe.html"><img alt="Subscribe free" src="assets/readme/btn-subscribe.svg" height="46"></a>
  <a href="https://hackwithdc.github.io/newsploit/start.html"><img alt="New here? Start with the basics" src="assets/readme/btn-start.svg" height="46"></a>
</p>

<p align="center"><b>Latest edition:</b> <a href="https://hackwithdc.github.io/newsploit/editions/2026-12-30/">Wednesday, 30 December 2026</a> · <a href="https://hackwithdc.github.io/newsploit/archive.html">all <!--editions-->9<!--/editions--> editions</a></p>

**newsploit** is a free daily cyber security newspaper for students and people starting in security or GRC. It reads the news so you don't have to open 13 tabs, then explains each news item without the jargon.

<details>
<summary><b>The 13 sources</b></summary>

| Type | Sources |
|---|---|
| **News** | [The Hacker News](https://thehackernews.com/) · [BleepingComputer](https://www.bleepingcomputer.com/) · [Dark Reading](https://www.darkreading.com/) · [SANS NewsBites](https://www.sans.org/newsletters/newsbites/) |
| **Government, standards and privacy** | [CISA KEV catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [NIST CSRC](https://csrc.nist.gov/news) · [ENISA](https://www.enisa.europa.eu/news) · [CERT-In](https://www.cert-in.org.in/) · [IAPP](https://iapp.org/news/) |
| **Deep dives** | [Krebs on Security](https://krebsonsecurity.com/) · [Darknet Diaries](https://darknetdiaries.com/) · [Risky Business](https://risky.biz/) · [Verizon DBIR](https://www.verizon.com/business/resources/reports/dbir/) |

</details>

<details>
<summary><b>How it is built</b></summary>

It is a plain static site with no framework:

- **Python** builds every page from one JSON file per edition (`tools/build.py`).
- **HTML, CSS and JavaScript** run the site. Read marks, notes and quiz scores stay in your browser.
- **GitHub Actions** sends the daily email when an edition is merged, and **GitHub Pages** hosts the site.
- **Data format** and the checklist for each edition are in [tools/EDITION_GUIDE.md](tools/EDITION_GUIDE.md).

</details>

<sub>Made by [Diya Chaudhary](https://github.com/hackwithdc), with help from AI. Every news item links to its original article, and all original articles belong to their publishers. [How we work](https://hackwithdc.github.io/newsploit/method.html) · [Report a mistake](https://github.com/hackwithdc/newsploit/issues) · Code: [MIT](LICENSE) · Text: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)</sub>
