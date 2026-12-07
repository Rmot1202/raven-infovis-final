# Speaker Notes — Mapping Computer Science Research

Raven Mott · Information Visualization Final Presentation · target 8–10 minutes

Show these on screen while you talk: `outputs/research_discovery_dashboard.html` (live demo), `outputs/wireframe_v0.png`, and the notebook sections named in each part.

The website now has a collapsed **Show code for this step** excerpt on every story step. Open the excerpt when explaining the related chart or data choice. The prototype example is explicitly marked as an illustrative anti-pattern; the other excerpts are adapted from the analysis notebook or site implementation.

---

## 1. Problem and dataset (about 1 min 15 s)

**Show:** the notebook title and Section 1.

- "My project builds on the Research Discovery Network, a platform I built that collects computer science papers from arXiv and OpenAlex."
- "The problem: a student looking for a research area sees thousands of papers but has no overview. Which topics are large? How has the mix changed? Where does the work come from?"
- "My main question is: how is CS research activity spread across topics, time and geography *within this collection*, and how far can its affiliation data be trusted?"
- "I used the entire database: all 117,784 records, downloaded through the site's public API. After removing 530 duplicates, mostly the same paper from both arXiv and OpenAlex, that leaves 117,254 papers."
- "Because there's no sampling, every number in my charts is an exact count for the collection, not an estimate."
- "A completeness check confirms the download matches the database's own yearly totals exactly."

## 2. Audience and tasks (about 45 s)

**Show:** Section 3, the task table.

- "My audience is students and early-career researchers. They're comfortable with bar and line charts, but they don't know how the database works."
- "I designed for six tasks: rank topics, examine change over time, explore geography, rank institutions, judge how reliable the affiliation data is, and compare record sources."
- "That fifth task, judging reliability, shaped a lot of my design decisions, as you'll see."

## 3. Design process: wireframe to prototype (about 1 min 15 s)

**Show:** the wireframe image, then the rejected prototype v1 chart (Section 4.2).

- "I started with this wireframe. It sets the reading order: time first for context, then topics, then geography and institutions."
- "I deliberately put the coverage panel next to the map, so any claim about geography is always read alongside how much data supports it."
- "This is my first prototype, and I rejected it. It draws one continuous line of yearly counts with no annotations."
- "It misleads in three ways. The line connects 2015 straight to 2026, which hides that almost nothing from 2016 to 2025 was collected. The 2015 drop looks like a decline, but the import just stopped mid-year. And the 2026 spike looks like research growth, but it actually comes from a new daily import process."

## 4. Major design decisions (about 1 min 30 s)

**Show:** Section 5 previews, or point to each view in the dashboard.

- **Timeline.** "Year is mapped to horizontal position and paper count to vertical position. I break the line at each collection period and shade the 2016–2025 gap. The annotations mark 2015 and 2026 as partial years."
- **Topic ranking.** "I used horizontal bars sorted on a common baseline, because length is read very accurately and there's room for full topic names. I rejected a pie chart or treemap because angle and area are harder to compare."
- **Coverage panel.** "100% stacked bars show documented vs. not documented. They have direct percentage labels, so meaning doesn't depend on color."
- **Map.** "I used proportional circles instead of a choropleth. A choropleth fills each whole country, which makes large countries look more important, and it's hard to tell 'no data' apart from 'zero'. Circle area shows magnitude regardless of land size."
- **Institution ranking.** "This uses the same bar encoding as the topic chart, so both rankings are read the same way."
- "Every view uses one colorblind-safe blue from the Okabe–Ito palette. Selection is shown by lightness, not by a different hue."

## 5. Final visualization and interaction: live demo (about 2 min)

**Show:** the dashboard HTML in a browser. Do each step slowly.

1. "Here's the full dashboard with everything selected. Machine Learning, AI and Information Theory are almost tied as the largest topics overall, at about 10% each."
2. **Brush 2026 on the timeline.** "When I drag across 2026, every other view updates. Now Machine Learning, AI and Computer Vision lead. The coverage panel says only 25% of these papers have a documented country."
3. **Click Machine Learning.** "Clicking a topic filters the timeline, map and institutions. Shift-click adds a second topic to compare."
4. **Switch the source toggle to arXiv.** "This is the most interesting interaction. With all sources, China leads 2026. With arXiv only, the U.S. leads at 32%. The map depends on which source the record came from."
5. **Hover a bar or circle.** "Tooltips show exact counts, so viewers can tell when a result rests on very few papers."
6. "Double-click clears a selection."

## 6. Feedback and revisions (about 1 min)

**Show:** Section 7. Summarize only feedback you actually collected; leave the prompts blank if you have not run reviews.

> Fill this part in after your review sessions. Only describe feedback you actually received.

- "I had [number] people try five tasks: find the largest 2026 topic, compare two topics over time, explain the 2016–2025 gap, judge how reliable the map is, and try the source toggle."
- "[Reviewer 1] had trouble with ___, so I changed ___ because ___."
- "[Reviewer 2] noticed ___, so I ___."
- "The main lesson was ___."

## 7. Code evidence: collection choices shape the charts (about 40 s)

**Show:** the website's "The claim, in code" slide, plus the expandable code excerpt on each relevant story step.

- "Each step has an expandable code excerpt tied to the chart or data decision on screen. These excerpts make the method inspectable instead of asking the audience to take my explanation on trust."
- "The `era` function labels the backfill, the sparse 2016–2025 period and the partial 2026 import. The timeline groups by era, which is why the missing years do not become a continuous line that looks like a research decline."
- "The coverage code keeps missing country data as 'Not documented.' The map only shows records with documented countries, so it describes a subset of the collection."
- "The aggregation groups by one primary category per paper. That's useful for comparing topics, but it does not represent every field listed on interdisciplinary papers."
- "The prototype slide labels its year-only line as an illustrative anti-pattern; it is not presented as the exact original prototype source."
- "These rules are why my conclusion is specifically about the collection: the measured picture depends on what was imported and how each record was classified."

## 8. Key findings (about 1 min)

**Show:** Section 9, "What the data shows".

- **Collection gaps:** "The collection covers 1991 to mid-2015 and 2026, with almost nothing in between: 486 papers for ten years vs. 48,309 in 2026. The timeline's shape reflects how the database was filled, not research growth or decline."
- **Topic shift:** "Information Theory leads the older papers at 15%. In 2026, Machine Learning at 16%, AI at 14% and Computer Vision at 13% lead."
- **Source bias:** "OpenAlex records list a country more than twice as often as arXiv records, 53% vs. 24%. In 2026 only 5% of arXiv papers list a country. That changes which country appears to lead."
- **Coverage:** "Only 29% of papers list a country, and almost none before 2009."

## 9. Limitations, ethics and close (about 1 min)

**Show:** Section 10.

- "This visualization shows how many papers were *collected*, not research quality or impact. The subtitle says so directly."
- "71% of papers can't appear on the map, so the coverage panel keeps them visible as a share."
- "Each paper is counted once, under its primary category, even though 60% list more than one. That under-represents interdisciplinary work."
- "Each paper stores only one country, so international collaborations get credited to a single place."
- "arXiv and affiliation extraction favor English-language, well-indexed institutions, so some regions and researchers are missing."
- **Close:** "Why did I visualize the data this way? Because my audience needs to compare topics and explore geography, but they also need to see where the data is thin. Every design choice either supports one of those tasks or stops a misleading reading. Thank you. I'm happy to take questions."

---

## Backup answers for questions

- **Why the whole database instead of a sample?** "So every number is an exact count. Small groups like single institutions or early years aren't distorted by sampling. To keep the charts fast, I pre-aggregate the 117,254 papers into about 29,000 unique combinations with a count."
- **Why not use a log scale on the timeline?** "My audience is students. A linear scale shows real magnitudes honestly, and the annotations explain the spike."
- **Why are some institution counts so small?** "Only about a third of papers have a documented institution, and in 2026 almost no arXiv papers do. Even the top 2026 institutions have only 32 to 57 papers, so I frame the chart as exploration, not a ranking."
- **Could you show collaborations?** "Not with this data. The database stores only one institution and country per paper. Supporting that would need full author-affiliation lists."
