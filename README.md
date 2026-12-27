<a href="https://hackwithdc.github.io/newsploit/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.png"><img src="assets/readme/hero-light.png" alt="newsploit: cyber security news you can learn from. 13 trusted sources, every morning, explained in simple words." width="100%"></picture></a>

<p align="center">
  <a href="https://hackwithdc.github.io/newsploit/"><img alt="Read today's edition" src="assets/readme/btn-read.svg" height="46"></a>
  <a href="https://hackwithdc.github.io/newsploit/subscribe.html"><img alt="Subscribe free" src="assets/readme/btn-subscribe.svg" height="46"></a>
  <a href="https://hackwithdc.github.io/newsploit/start.html"><img alt="New here? Start with the basics" src="assets/readme/btn-start.svg" height="46"></a>
</p>

<p align="center"><b>Latest edition:</b> <a href="https://hackwithdc.github.io/newsploit/editions/2026-12-27/">Sunday, 27 December 2026</a> · <a href="https://hackwithdc.github.io/newsploit/archive.html">all <!--editions-->6<!--/editions--> editions</a></p>

**newsploit** is a free daily cyber security newspaper for students and people starting in security or GRC. It reads the news so you don't have to open 13 tabs, then explains each news item without the jargon.

## See it

<table>
<tr>
<td width="50%" valign="top">
<a href="https://hackwithdc.github.io/newsploit/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/briefing-dark.png"><img src="assets/readme/briefing-light.png" alt="A briefing card about the Nexi breach, explained in simple words" width="100%"></picture></a>
<h3><a href="https://hackwithdc.github.io/newsploit/">Today's briefing</a></h3>
<p>The top news of the day, one card at a time, with a question on each and a one-minute quiz.</p>
</td>
<td width="50%" valign="top">
<a href="https://hackwithdc.github.io/newsploit/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/map-dark.png"><img src="assets/readme/map-light.png" alt="World map with the countries in the news marked" width="100%"></picture></a>
<h3><a href="https://hackwithdc.github.io/newsploit/">News by country</a></h3>
<p>Tap a country on the map to see what happened there.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://hackwithdc.github.io/newsploit/topics.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/topics-dark.png"><img src="assets/readme/topics-light.png" alt="Topic covers such as ransomware, data breaches and malware" width="100%"></picture></a>
<h3><a href="https://hackwithdc.github.io/newsploit/topics.html">Topics</a></h3>
<p>Ransomware, data breaches, phishing, malware and more, as quick cards from the real news.</p>
</td>
<td width="50%" valign="top">
<a href="https://hackwithdc.github.io/newsploit/interview.html"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/readme/interview-dark.png"><img src="assets/readme/interview-light.png" alt="An interview tip with a short answer about a recent attack" width="100%"></picture></a>
<h3><a href="https://hackwithdc.github.io/newsploit/interview.html">Interview tips</a></h3>
<p>Short answers about recent attacks that you can say in your own words.</p>
</td>
</tr>
</table>

## Every news item explains

| Part | What you get |
|---|---|
| **In simple words** | A short explanation with no jargon, for complete beginners. |
| **What happened** | The facts as the source reported them, with a link to the original article. |
| **Technical terms** | Words like CVE, RCE and web shell explained, plus a growing glossary. |
| **The GRC lesson** | What it means for governance, risk and compliance: which control failed and which rule or framework applies. |
| **Who is involved** | The people, companies, products and threat groups in the news. |

## The 13 sources

| Type | Sources |
|---|---|
| **News** | [The Hacker News](https://thehackernews.com/) · [BleepingComputer](https://www.bleepingcomputer.com/) · [Dark Reading](https://www.darkreading.com/) · [SANS NewsBites](https://www.sans.org/newsletters/newsbites/) |
| **Government, standards and privacy** | [CISA KEV catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [NIST CSRC](https://csrc.nist.gov/news) · [ENISA](https://www.enisa.europa.eu/news) · [CERT-In](https://www.cert-in.org.in/) · [IAPP](https://iapp.org/news/) |
| **Deep dives** | [Krebs on Security](https://krebsonsecurity.com/) · [Darknet Diaries](https://darknetdiaries.com/) · [Risky Business](https://risky.biz/) · [Verizon DBIR](https://www.verizon.com/business/resources/reports/dbir/) |

## How it's made

Each edition is researched and written with AI help from the original sources, then approved by the editor before it is published here and sent by email. Every news item links to its original article. [See how we work](https://hackwithdc.github.io/newsploit/method.html).

It is a plain static site with no framework:

- **Python** builds every page from one JSON file per edition (`tools/build.py`).
- **HTML, CSS and JavaScript** run the site. Read marks, notes and quiz scores stay in your browser.
- **GitHub Actions** sends the daily email when an edition is merged, and **GitHub Pages** hosts the site.

<details>
<summary>What is in each folder</summary>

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

</details>

## About

Created and edited by **Diya Chaudhary** ([hackwithdc](https://github.com/hackwithdc)), an eJPT-certified Python programmer and aspiring penetration tester. Say hello on [LinkedIn](https://www.linkedin.com/in/diya-chaudhary/) or [Instagram](https://www.instagram.com/hackwithdc/).

Sister project: [nistcsfhub](https://github.com/hackwithdc/nistcsfhub), a free course on the NIST Cybersecurity Framework 2.0.

Found a mistake, or want a source added? [Open an issue](https://github.com/hackwithdc/newsploit/issues).

## License

Site code: [MIT](LICENSE). Edition text: [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), free to share with credit for non-commercial use.

<sub>newsploit summarises and links to public reporting. All original articles belong to their publishers. Nothing here is legal or professional advice.</sub>
