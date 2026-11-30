---
title: "The Collection Shapes the Picture: Mapping Computer Science Research"
subtitle: "Information Visualization Final Project — Design Report"
author: "Raven Mott"
date: "November 2026"
---

**Project type:** Explanatory data story with an exploratory dashboard. **Live site:** https://rmot1202.github.io/raven-infovis-final/ · **Code and notebook:** https://github.com/Rmot1202/raven-infovis-final

## 1. Problem and audience

Students choosing a research area face thousands of papers and no overview. They can't easily see which topics are large, how the topic mix changes over time, or where the documented work comes from. My question: **how is computer science research distributed across topics, time, and geography within the Research Discovery Network's collected papers, and how far can the collection's affiliation data be trusted?**

The audience is students and early-career researchers. They can read bar and line charts but don't know how the database was built. I want them to (1) compare and rank topics, (2) see how the topic mix shifted between collection periods, (3) explore documented geographic and institutional patterns, and (4) understand what the collection does *not* cover. The core message is that **the collection shapes the picture**.

## 2. Dataset and tasks

**Source.** The complete Research Discovery Network database (PostgreSQL), downloaded through its public API (https://research-discovery-network.onrender.com/). Records come from the arXiv API (computer science categories) and OpenAlex (CS-tagged works). Affiliations come from OpenAlex author metadata and PDF first-page text.

**Scope and preprocessing.** All 117,784 records (snapshot 29 Nov 2026) were used, with no sampling. Removing duplicates by ID and normalized title leaves **117,254 papers** (arXiv 97,623; OpenAlex 19,631). Further steps: parse dates and flag 2015 and 2026 as partial years; label collection periods (backfill 1991–mid-2015; 2026 import); clean institution names; and keep missing affiliations as "Not documented" rather than zero. Each paper is counted once under its primary category, because 60% of papers list several categories and counting every category would inflate totals 1.87×.

**Attributes.** Publication year/month (temporal, ordered); primary category (nominal, 40 levels); category list (nominal, multi-valued); source (nominal, 2 levels); country and institution (nominal, often missing); author count (quantitative); paper count (quantitative, derived).

**Tasks.** T1 rank/compare topics · T2 examine change over time · T3 explore geographic patterns · T4 rank institutions · T5 summarize/judge reliability (how much of the selection has affiliation data?) · T6 filter and compare by source.

## 3. Major visualization decisions

The site follows a **martini-glass structure** (Segel & Heer, 2010). A guided, annotated scroll story (the "stem") leads into a free coordinated explorer (the "bowl"). Each step has a card that explains its design choice.

| View (task) | Marks and channels | Why this design | Alternatives rejected |
|---|---|---|---|
| **Unit dots** (overview) | Point marks; 1 dot = 25 papers; position groups by period; color = source | Makes the scale and the uneven filling of the collection concrete before any chart | Single total number (no sense of how the collection is distributed) |
| **Timeline** (T2) | Line + point marks; year → x position, count → y position; line broken by period; gap as a shaded rectangle | Position on a common scale is the most accurate channel for quantities over ordered time | Bars per year (shape harder to read); stacked area by topic (40 layers, shifting baseline) |
| **Topic ranking** (T1) | Horizontal bars; topic → sorted y position, count → length from zero | Length on a shared baseline is read accurately; horizontal layout fits full topic names | Pie/treemap (angle and area are worse for ranking); word cloud (no quantitative reading) |
| **Coverage** (T5) | 100% stacked bars; share → length; documented vs. not → lightness + text label | Shows how much of the data the map and institution views are based on | Hiding missing records (would silently bias the map) |
| **Map** (T3) | Circles at country centroids, Equal Earth projection; count → circle *area* | Shows magnitude independently of land area and separates "no data" from "zero" | Choropleth (inflates large countries; "no data" looks like "zero") |
| **Institution ranking** (T4) | Same bar encoding as the topic ranking | Consistent encodings lower cognitive load | Table only (no quick comparison) |

The views work together as one system. The timeline sets the time context, the rankings answer "what," and the map and institution views answer "where." The coverage panel always sits next to the map so geographic claims are read with their reliability.

## 4. Interaction and usability

The explorer links every view. Choosing a **source toggle** (All / arXiv / OpenAlex), a **year range**, or one or more **topics** filters the timeline, rankings, map, and coverage at once. Tooltips give exact counts, so small groups read as small. The story moves with scrolling or the arrow keys and Space, and **N** opens the speaker notes for presenting. Each interaction maps to a task: the source toggle supports T6 and exposes the source bias on the map, and topic selection supports T1–T4 for a reader's own area.

**Readability and accessibility.** The palette is colorblind-safe (Okabe–Ito blue #0072B2 for data, grey for "not documented" and gaps) and has no red–green distinctions. Selection is shown by lightness, and coverage also has text labels, so meaning never depends on hue alone. Text is near-black on an off-white background, and the WCAG contrast check is in the notebook. Charts are labeled directly instead of with legends where possible, topic names are written out (not just cs.XX codes), rankings show the top 15, and there's no 3-D or dual axes. The layout was tested at desktop width and on a 375 px phone screen. The whole site can be used from the keyboard.

## 5. Design process, feedback, and revisions

**Wireframe (v0).** The wireframe was drawn before any data was plotted (included in the repository). It fixed the reading order (time first, then topic → geography → institution) and placed coverage beside the map.

**Prototype (v1) and self-critique.** The first prototype drew one continuous yearly line. It was misleading in three ways: the line bridged the 2016–2025 collection gap, it made the partial 2015 year look like a decline, and it made the partial 2026 year look like a boom. Revisions from testing the prototype against the tasks:

| Problem in v1 | Change | Why |
|---|---|---|
| Line bridged the collection gap | Line broken by period; gap shaded and labeled | Missing collection must not look like a trend |
| 2015 dip and 2026 spike misread | Partial-year annotations | Prevents false "decline" and "explosion" readings |
| Topics counted under every category | Primary-category counting | Full counting inflated totals 1.87× |
| Map alone implied "Country X leads CS" | Coverage panel and per-selection coverage text | Geographic claims read with their coverage |
| Choropleth in the sketch | Proportional symbols | Area bias and "no data" vs. "zero" |
| Rainbow topic colors | One hue; lightness for selection | 40 hues can't be told apart, and a single hue is colorblind-safe |

**Peer review (2–3 reviewers).** Reviewers were asked to: find the largest 2026 topic; compare Machine Learning and Information Theory over time; explain the 2016–2025 gap; say which country leads for their topic and how sure they can be; and check whether the map changes with arXiv only.

| Reviewer | What they tried / what confused them | What I changed | Why |
|---|---|---|---|
| Reviewer 1 | *[fill in]* | *[fill in]* | *[fill in]* |
| Reviewer 2 | *[fill in]* | *[fill in]* | *[fill in]* |
| Reviewer 3 | *[fill in]* | *[fill in]* | *[fill in]* |

## 6. Key findings

- **The collection has gaps.** There are 68,459 backfill papers (1991–mid-2015; peak 2014 with 12,840), only 486 papers for all of 2016–2025, and 48,309 for 2026. Of the 2026 papers, 47,312 are dated October or November, when the daily import ran. The timeline shows how the database was filled, not how research grew.
- **The topic mix shifted.** Information Theory leads the backfill (15%), followed by AI (7%) and Networking (6%). In 2026 the leaders are Machine Learning (16%), AI (14%), Computer Vision (13%), and Security (8%).
- **The source changes the map.** OpenAlex lists a country 53% of the time vs. 24% for arXiv, and only 5% for 2026 arXiv papers. For 2026 with all sources, China leads (19%), then the U.S. (12%), India (11%), and Indonesia (10%). With arXiv only, the U.S. leads (32%) and China follows (17%).
- **Coverage is limited.** Only 29% of papers have a documented country, and almost none before 2009. The map and institution charts describe a minority of the collection.

## 7. Ethics, bias, and limitations

**What it emphasizes:** the *volume of collected papers*, not quality, impact, or importance. The subtitle and the notes say so. **What is hard to see:** the 71% of papers with no documented country (kept visible as a share in the coverage view); interdisciplinary work, which primary-category counting hides; and international collaborations, which are credited to a single institution or country. **How it could mislead:** with a false trend from the collection gap (prevented by the broken line, shaded gap, and annotations), a "Country X dominates CS" reading (prevented by the coverage panel and source toggle), and over-reading small institution counts (the 2026 top ten have only 32–57 papers each; exact counts are in the tooltips). **Dataset bias:** arXiv favors fields and regions that post preprints, and affiliation extraction works best for well-indexed, English-language institutions. **Who is missing:** researchers without an arXiv or OpenAlex presence, work from 2016–2025, and papers whose PDFs didn't expose an affiliation. **Snapshot:** this is the full database as of 29 Nov 2026, and the 2026 numbers will keep changing as imports continue.
