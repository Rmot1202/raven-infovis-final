"""Download every paper in the Research Discovery Network from its public API.

Usage:  python fetch_full.py
Writes data/full_db_year_totals.json, data/full_db_filters_snapshot.json and data/rdn_full_raw.json.gz.
The API returns at most 100 papers per request, so this makes about 1,200 requests (roughly 10-60 minutes
on the free-tier server). Pages are cached in data/pages/ so an interrupted run can resume.
Results change as the live database changes.
"""
import gzip, json, os, time, urllib.request, concurrent.futures as cf
from pathlib import Path

API = "https://research-discovery-network.onrender.com/api"
DATA = Path("data"); PAGES = DATA / "pages"; PAGES.mkdir(parents=True, exist_ok=True)
KEEP = ["arxiv_id", "source", "title", "published_at", "primary_category", "categories",
        "institution", "country", "venue", "cited_by_count"]

def get_json(url, tries=6):
    for a in range(tries):
        try:
            return json.load(urllib.request.urlopen(url, timeout=180))
        except Exception:
            if a == tries - 1: raise
            time.sleep(4 * (a + 1))

json.dump(get_json(f"{API}/filters"), open(DATA / "full_db_filters_snapshot.json", "w"))
year_totals = {y: get_json(f"{API}/papers?limit=1&year={y}")["total"] for y in range(1991, 2027)}
json.dump(year_totals, open(DATA / "full_db_year_totals.json", "w"))

def page(job):
    y, o = job; fn = PAGES / f"{y}_{o:06d}.json"
    if fn.exists(): return json.load(open(fn))
    d = get_json(f"{API}/papers?limit=100&offset={o}&year={y}&sort=newest")
    rows = [{k: p.get(k) for k in KEEP} | {"n_authors": len(p.get("authors") or [])} for p in d["papers"]]
    json.dump(rows, open(fn, "w")); return rows

jobs = [(y, o) for y, n in year_totals.items() for o in range(0, n, 100)]
print(f"{sum(year_totals.values()):,} papers in {len(jobs)} pages")
rows = []
with cf.ThreadPoolExecutor(4) as ex:
    for i, r in enumerate(ex.map(page, jobs)):
        rows += r
        if i % 100 == 0: print(f"  page {i}/{len(jobs)}: {len(rows):,} papers")
with gzip.open(DATA / "rdn_full_raw.json.gz", "wt", encoding="utf-8") as f:
    json.dump(rows, f)
print(f"Saved {len(rows):,} papers to data/rdn_full_raw.json.gz")
