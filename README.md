# The Collection Shapes the Picture

Interactive scrollytelling story and slide deck for an Information Visualization final project, built on the full Research Discovery Network database (117,254 de-duplicated computer science papers from arXiv and OpenAlex).

**Live site:** https://rmot1202.github.io/raven-infovis-final/

- Arrow keys / Space: move between slides. N: open speaker notes.
- Built with D3 v7 and topojson; data is pre-aggregated in `data/papers.json`.
- Source data: [Research Discovery Network](https://github.com/Rmot1202/research-discovery-network).

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000.

## Project files (`info/`)

Everything submitted for the course is in [`info/`](info/):

| File | What it is |
|---|---|
| `info/Design_Report.docx` / `.md` | 2–3 page design report |
| `info/Speaker_Notes.docx` | Presentation speaker notes (8–10 min) |
| `info/Research_Discovery_InfoVis_Final.ipynb` | Executed analysis notebook (full database) |
| `info/research_discovery_dashboard.html` | Coordinated dashboard exported from the notebook (opens in any browser) |
| `info/notebook_project/` | Notebook with data, outputs, `fetch_full.py`, and `requirements.txt` to reproduce it |
| `info/story_website/` | Copy of the story site source |
