# Mapping Computer Science Research — Information Visualization Final Project

Raven Mott · Data: the complete Research Discovery Network database (117,784 records → 117,254 papers after de-duplication, snapshot 2026-11-29).

## Files
- `Research_Discovery_InfoVis_Final.ipynb` — the full project notebook (already executed).
- `outputs/research_discovery_dashboard.html` — interactive coordinated dashboard (open in any browser).
- `outputs/research_discovery_dashboard.png` — static image for the report/slides.
- `outputs/wireframe_v0.png` — initial wireframe.
- `data/rdn_full_raw.json.gz` — every paper in the database, downloaded from the public API; plus reference files (year totals, category counts, world map, country centroids).
- `Speaker_Notes.md` — timed presentation notes (also in the notebook appendix).
- `fetch_full.py` — downloads the whole database again from the live API (optional; about 1,200 requests).

## Run
```
pip install -r requirements.txt
jupyter lab Research_Discovery_InfoVis_Final.ipynb   # then Kernel → Restart & Run All
```
Run the notebook from this folder so the relative `data/` and `outputs/` paths resolve.
