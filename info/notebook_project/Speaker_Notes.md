# Speaker Notes — Mapping Computer Science Research

Raven Mott · Information Visualization Final Presentation · target 8–10 minutes

Show the live story website while you present; use the coordinated explorer for the interaction demo.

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

## 3. Major design decisions (about 1 min 30 s)

**Show:** Section 5 previews, or point to each view in the dashboard.

- **Timeline.** "Year is mapped to horizontal position and paper count to vertical position. I break the line at each collection period and shade the 2016–2025 gap. The annotations mark 2015 and 2026 as partial years."
- **Topic ranking.** "I used horizontal bars sorted on a common baseline, because length is read very accurately and there's room for full topic names. I rejected a pie chart or treemap because angle and area are harder to compare."
- **Coverage panel.** "100% stacked bars show documented vs. not documented. They have direct percentage labels, so meaning doesn't depend on color."
- **Map.** "I used proportional circles instead of a choropleth. A choropleth fills each whole country, which makes large countries look more important, and it's hard to tell 'no data' apart from 'zero'. Circle area shows magnitude regardless of land size."
- **Institution ranking.** "This uses the same bar encoding as the topic chart, so both rankings are read the same way."
- "Every view uses one colorblind-safe blue from the Okabe–Ito palette. Selection is shown by lightness, not by a different hue."

## 4. Final visualization and interaction: live demo (about 2 min)

**Show:** the dashboard HTML in a browser. Do each step slowly.

1. "Here's the full dashboard with everything selected. Machine Learning, AI and Information Theory are almost tied as the largest topics overall, at about 10% each."
2. **Brush 2026 on the timeline.** "When I drag across 2026, every other view updates. Now Machine Learning, AI and Computer Vision lead. The coverage panel says only 25% of these papers have a documented country."
3. **Click Machine Learning.** "Clicking a topic filters the timeline, map and institutions. Shift-click adds a second topic to compare."
4. **Switch the source toggle to arXiv.** "This is the most interesting interaction. With all sources, China leads 2026. With arXiv only, the U.S. leads at 32%. The map depends on which source the record came from."
5. **Hover a bar or circle.** "Tooltips show exact counts, so viewers can tell when a result rests on very few papers."
6. "Double-click clears a selection."

## 5. Key findings (about 1 min)

**Show:** Section 9, "What the data shows".

- **Collection gaps:** "The collection covers 1991 to mid-2015 and 2026, with almost nothing in between: 486 papers for ten years vs. 48,309 in 2026. The timeline's shape reflects how the database was filled, not research growth or decline."
- **Topic shift:** "Information Theory leads the older papers at 15%. In 2026, Machine Learning at 16%, AI at 14% and Computer Vision at 13% lead."
- **Source bias:** "OpenAlex records list a country more than twice as often as arXiv records, 53% vs. 24%. In 2026 only 5% of arXiv papers list a country. That changes which country appears to lead."
- **Coverage:** "Only 29% of papers list a country, and almost none before 2009."

## 6. Closing

- **Close:** "This story has shown how the collected papers are distributed across topics, time and geography. Thank you. I'm happy to take questions."

---

## Backup answers for questions

- **Why the whole database instead of a sample?** "So every number is an exact count. Small groups like single institutions or early years aren't distorted by sampling. To keep the charts fast, I pre-aggregate the 117,254 papers into about 29,000 unique combinations with a count."
- **Why not use a log scale on the timeline?** "My audience is students. A linear scale shows real magnitudes honestly, and the annotations explain the spike."
- **Why are some institution counts so small?** "Only about a third of papers have a documented institution, and in 2026 almost no arXiv papers do. Even the top 2026 institutions have only 32 to 57 papers, so I frame the chart as exploration, not a ranking."
- **Could you show collaborations?** "Not with this data. The database stores only one institution and country per paper. Supporting that would need full author-affiliation lists."
