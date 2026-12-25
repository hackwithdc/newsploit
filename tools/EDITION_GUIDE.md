# How to make a newsploit edition

This is the checklist for the daily run (human or Claude). The editorial rules are the
ones published on [method.html](../method.html); this file adds the data format.

## The rule that matters most

**Nothing is published without the editor's approval.** A new edition goes on its own
branch (`edition/YYYY-MM-DD`) with a pull request into `main`. GitHub Pages serves `main`,
so merging the pull request is the approval that publishes it. Never push an edition
straight to `main`.

## Steps

1. Read all 13 sources (list below). Open each article where the site allows it.
   Use roughly the last 3 days for daily sources; slower sources can carry older items.
   **Skip news that already ran.** Before adding an item, check whether its article URL
   is in any earlier `editions/*/edition.json`. If it is and nothing new has been
   reported, leave it out. If there is a real new development (a new article, a new
   statement, new numbers), add the new article; if you must reuse the same URL, add an
   `"update"` field of one or two plain sentences saying what changed since it last ran.
   A source with nothing new gets a short intro saying so and no repeated items.
   `build.py` marks any repeat it finds and prints how many there are: aim for 0.
2. Write `editions/YYYY-MM-DD/edition.json` (format below). Date and day are India time.
3. Run `python3 tools/build.py --check YYYY-MM-DD`, fix anything it reports, then
   `python3 tools/build.py YYYY-MM-DD`. This writes the edition page, the JSON export,
   the home page, `data/editions.json`, `archive.html` and the README links.
4. Open the built page in a browser and look at the Home page and open a few source pages to read through their news.
5. Commit on `edition/YYYY-MM-DD` and push the branch. If a pull request tool is
   available, open one titled `Edition: <weekday, D Month YYYY>: <lead headline>` whose
   description lists the lead story, the action checklist items and anything uncertain
   the editor should check. Otherwise give the editor the compare link,
   `https://github.com/hackwithdc/newsploit/compare/main...edition/YYYY-MM-DD`, where
   GitHub offers "Create pull request" and then "Merge".

## Email

When an edition is merged into `main`, `.github/workflows/email.yml` emails it to
subscribers through Buttondown (headlines, "What to do today" and a link to the full
edition). It waits until the page is live, and only sends for a newly added edition, never
for edits to an old one. Preview any edition's email with `python3 tools/send_email.py DATE`.
To test, run the workflow by hand from the Actions tab with mode `draft`.

## Editorial rules (from method.html)

- **Facts stay with the source.** Every story links to its original article. Do not add
  facts the source does not report. Where sources disagree or something is unconfirmed,
  say so in the story.
- **CISA KEV numbers and due dates come from CISA's own data** (the catalog page, or the
  official `cisagov/kev-data` feed if the page will not load; say which you used in the intro).
- **Write in your own words.** Summaries and explanations are paraphrased; do not copy
  sentences from articles. Short quotes only when the exact words matter.
- **"Terms explained" and "GRC lesson" are newsploit's own explanation.** GRC lessons
  describe good practice and say plainly when something is an actual legal requirement.
  They are not legal advice.
- **When an article will not open**, do not summarise it: list its headline in an "Also on the page" item and link the headline to the original article (`<a href="…" target="_blank" rel="noopener">`).
- **When a source has nothing new, say so** in its intro and give its latest items with dates.
- **Labels** are worked out by the page from the story date and headline. Set `"pri"` on a
  story only to override: `must` (exploited flaws, breaches, active attacks), `worth`
  (patches, research, industry news), `learn` (standards, policy, privacy law, background).
- Headlines that start with "Also", "Other", "Earlier" or "Internet Storm Center" are
  treated as round-ups: no labels, not counted as stories.

## The 13 sources (keep this order and these ids)

| id | name | kind |
|---|---|---|
| thn | The Hacker News | Daily news |
| bc | BleepingComputer | Daily news |
| dr | Dark Reading | Daily news |
| sans | SANS NewsBites (`short`: SANS) | Twice-weekly newsletter |
| risky | Risky Business | Weekly podcast and newsletter |
| kev | CISA Known Exploited Vulnerabilities (`short`: CISA KEV) | Government catalog |
| nist | NIST CSRC | Standards body |
| enisa | ENISA | EU agency |
| iapp | IAPP | Privacy news |
| certin | CERT-In | Indian government advisories |
| krebs | Krebs on Security (`short`: Krebs) | Investigations |
| dd | Darknet Diaries | Podcast |
| dbir | Verizon DBIR | Annual report |

Copy `name`, `url` and `kind` from the previous edition so they stay consistent.

## edition.json format

```jsonc
{
  "date": "2026-12-22",                 // India date of the edition
  "day": "Tuesday, 22 December 2026",   // must match the date
  "read_on": "22 December 2026",        // when the sources were read (footer)
  "front": {
    "kicker": "Lead story, across four sources",
    "headline": "…",
    "dek": "Two or three sentences: what happened and why it matters.",
    "read_on": ["bc", "sans", "kev"],    // source ids that cover the lead
    "timeline": {                        // optional
      "label": "Short accessible label", "title": "How fast it moved",
      "items": [["8 Dec", "What happened"], ["Within hours", "…"]],
      "sources": "BleepingComputer, SANS NewsBites."
    },
    "todo": [["Short action title", "One or two sentences on what to do and why.",
              ["thn-4", "kev"]]]          // third item: links to the news it comes from,
                                          // "<source id>-<news index>" or a source id alone
  },
  "sources": [
    {
      "id": "thn", "name": "The Hacker News", "url": "https://thehackernews.com/",
      "kind": "Daily news", "span": "20 to 22 December 2026",
      "intro": "One paragraph: what this source covers and what stood out this time.",
      "st": [
        {
          "d": "22 Dec",                 // "22 Dec" or a range like "20 to 22 Dec"
          "t": "Headline as the source wrote it",
          "u": "https://… link to the original article",
          "by": "Author name (the writer of the original article; use the site name if none)",
          "sum": "One or two sentence summary.",
          "simple": "In simple words: 2 or 3 jargon-free sentences for a beginner (see below).",
          "body": ["<h4>What happened</h4><p>…</p>", "<h4>How it works</h4><p>…</p>"],
          "terms": [["Term", "Plain-language definition"]],
          "who": "People, companies and groups involved.",
          "people": [{"n": "KFC Japan", "role": "Its customers' details were taken."}],  // required, see below
          "grc": "The governance, risk and compliance lesson.",
          "pri": "must"                  // optional override: must | worth | learn
        }
      ]
    },
    // CISA KEV: "st": [] plus a table
    { "id": "kev", "…": "…", "st": [],
      "kevt": [["18 Dec", "CVE-…", "Product", "Weakness", "Due date (add \"(today)\" if due today)"]],
      "kevx": "<h4>How to read this page</h4><p>…</p>",
      "kevg": "GRC lesson for the KEV page.",
      "kev_when": "16 to 18 Dec", "kev_line": "25 vulnerabilities added; …" },
    // Verizon DBIR: "st": [] and "dbir": true; the report text lives in dbir_html
    { "id": "dbir", "…": "…", "st": [], "dbir": true,
      "dbir_when": "2026 edition", "dbir_line": "One-line headline for the index" }
  ],
  "glossary": [["CVE", "Common Vulnerabilities and Exposures: …"]],
  "dbir_html": "<div class=\"band\">…</div>"   // copy from the previous edition unless a new DBIR is out
}
```

`body`, `kevx` and `dbir_html` are HTML. Everything else is plain text (the page escapes it).


## Lines on the map: `links` (optional)

The map on Home can draw a line from one country to another. Add one only when a news item
in this edition plainly says a group or person from one country targeted another country.
Most days have none, and then leave `links` out. Never guess from a group's name alone.

```json
"links": [{"from": "Russia", "to": "United States of America", "rid": "bc-0",
           "label": "Attacks on oil and gas sites", "suspected": true}]
```

- `from` and `to` are country names exactly as in `assets/world.json`.
- `rid` is the news item that says it, as `<source id>-<news index>`.
- `label` is a few plain words saying what happened.
- Set `"suspected": true` when the source says suspected, likely or medium confidence. The line is then dotted and marked "suspected".

## "In simple words" (required for every news item)

Readers include beginners who do not know the companies or the jargon. Give every news item (not "Also on the page" round-ups) a `simple` field, and give `front` a `simple` field for the lead news:

- 2 or 3 short sentences, no jargon, no CVE numbers or scores.
- Say what the company or product is in a few words the first time ("Grafana shows company data as charts").
- Use an everyday comparison where it helps (keys, locks, phone book, wristband).
- End with what a normal reader or user should do, if anything.

If a company, product or organisation appears that is not in `assets/whoswho.js`, add it there: `["Name|Other name","Company|Product|Organisation|Group|Technology","What it is.","Who uses it / why it matters."]`.


## "People and technology": who is involved (required for every news item)

Each news item ends with a list of the names in it. A reader sees each name with its part in
this news, and taps it to learn who or what it is. Write one entry in `people` per name in `who`,
the most important first:

```json
"people": [
  {"n": "KFC Japan", "role": "Its app customers' details were taken."},
  {"n": "Cloud analytics provider", "k": "Company", "role": "Attackers got the data through it.",
   "what": "A company that studies customer data for other businesses. KFC Japan has not named it."}
]
```

- `n`: the name on its own, without brackets.
- `role`: one short plain sentence (under 15 words) on its part in this news, only from the article.
- Names in `assets/whoswho.js` need nothing else: the explanation comes from there. Add companies,
  products and organisations that will come up again there.
- For one-off names (a person, an unnamed company) give `k` (Company, Product, Organisation, Group,
  Person or Technology) and `what`, one or two plain sentences. If little is known, say so.
- `terms` appear below as "Words to know". Keep each definition to one sentence.
- `build.py --check` lists the items that have no `people`.

## No emoji

Do not use emoji anywhere: not in headlines, summaries, "In simple words" lines, checklist items or the email. The site uses plain text and simple line icons only.

## Credit and honesty

- Every news item must have `"by"` (the original writer, or the site name) and `"u"` (the
  original article). The page shows "newsploit's summary of reporting by <writer> at
  <source>", linked to the original. Never present the summary as the writer's own words.
- newsploit is written with AI help and approved by DC. Do not write, anywhere, that every
  article was read in full or that every fact was verified.

## Must know, top 5, India, interview and first-hand sources

- **"Must know" is for action, not for every attack.** Set `"pri": "must"` on at most 5 to 6
  items: actively exploited flaws, zero-days, and breaches of services many readers use.
  Everything else is `"worth"` or `"learn"`. The page's "Today's top 5" is built from these.
- **`"interview"`** on each must-know item, and on all 5 of Home's top 5: 2 to 3 sentences a
  student could say in an interview: what happened, and which control or safety step would
  have helped. Items that have it get an "Interview tip" mark, and `build.py` collects every
  tip from every edition in `interview.html`. Write it to make sense on its own there.
- **`"india"`** only where something true and specific can be said (a CERT-In rule, an Indian
  company or users affected, a DPDP or RBI angle). Leave it out otherwise. Never guess.
- **`"primary"`**: `["Company's own notice", "https://…"]` when the affected company, CISA or a
  government body published its own statement or advisory, and its link came from a listing
  or article you read. Leave it out otherwise.
- Every news item gets its own page at `editions/<date>/n/<source>-<n>/` with share buttons,
  and goes into `topics.html` (and `interview.html` if it has a tip) and `feed.xml`. `build.py` makes these; nothing to write.

## "Guess first" question (4 to 6 items a day, not the top 5)

Topics shows each topic as a short set of cards. A card with a `guess` asks the question
before it shows the news, and the headline and "In simple words" text are the answer:

```json
"guess": {
  "q": "Someone got into accounts on a games shop using an old database. How old?",
  "o": ["A few weeks", "About a year", "More than ten years"],
  "a": 2
}
```

- Pick items from different topics. Items with a `quiz` don't need one.
- `q`: one curious question under 25 words that doesn't give the answer away. A real situation
  works well: "A website asks you to run a command to prove you're not a robot. Real or scam?"
- `o`: 2 or 3 short answers. Exactly one is right, and the item's `simple` text must show why.
- Never invent facts, never joke about victims, no scores and no blame.

## "What would you do?" question (required on each of the top 5)

The morning briefing shows today's top 5 as swipeable cards, and each card ends with a
two-choice question. Add a `quiz` field to each of the five items Home picks as the top 5
(the five most important new items, not the lead):

```json
"quiz": {
  "q": "Your company runs its own copy of ServiceNow, not the cloud version. ServiceNow says the flaw is fixed. What do you do?",
  "o": ["Nothing. ServiceNow already fixed it.", "Find who looks after our copy and get the update installed."],
  "a": 1,
  "why": "The fix reached the cloud version automatically. Copies that companies run themselves only get it when someone installs the update, and attackers are already using this flaw."
}
```

- `q`: a short, realistic situation for a student or new security or GRC person, in simple words.
- `o`: exactly two options. One is a common mistake, one is the better choice. Mix up which comes first.
- `a`: the index (0 or 1) of the better choice.
- `why`: one or two sentences, based only on facts in the news item. Never invent facts.
- No emoji, no trick questions, no blame. The reader should learn something either way.
- Items without a `quiz` still show in the briefing, just without the question.

## News about the reader's own apps

Home has a "News about your apps" section. Readers pick the apps they use and see the news
tagged with them, from this edition and earlier ones. The tags are written by hand, because
matching words gets it wrong: "Google finds a Linux flaw" is not news about anyone's Google app.

On every item that affects people who use an app in `data/apps.json`, add both fields:

```json
"apps": ["facebook", "instagram"],
"app_do": "Don't log in to Facebook inside an app you don't know. If you used one of these apps, delete it."
```

- `apps`: ids from `data/apps.json`. Tag an app only when its users are affected or the news is
  about the app itself. Leave out news where only the company is named, or that concerns only
  companies' servers. `games` covers game companies and shops; `iphone` and `android` cover
  the phones and Apple's and Google's own apps.
- `app_do`: one or two sentences on what a person who uses it should do, based on the article.
  If there is nothing to do, say "Nothing to do" and why.
- The item needs `simple` too. `build.py --check` reports a missing one.
- When choosing what to explain in full from the 13 sources, do not leave news about these apps
  in an "Also on the page" list if its article opens. Readers care most about these.
- Never stretch a tag to fill the section. An app with no news says so on the page.
