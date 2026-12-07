/* The collection shapes the picture — scroll story + coordinated explorer (D3 v7) */
(() => {
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const DUR = REDUCED ? 0 : 900;
const C = { blue: "#0072B2", pale: "#bcd7ec", grey: "#d3d0c8", ink: "#121212", muted: "#5c5a55", orange: "#E69F00", land: "#e7e3da", gap: "#ebe8e1" };
const fmt = d3.format(","), pct = d3.format(".0%");
const ERA = y => (y <= 2015 ? 0 : y <= 2025 ? 1 : 2);
const ERA_NAMES = ["Backfill 1991–2015", "Gap 2016–2025", "2026 (to Nov 29)"];
const SRC_NAMES = ["arXiv", "OpenAlex"];
const UNIT = 25; // papers per dot
const STEP_CODE = {
  hero: ["Notebook cell 5 · preparing the records", `df = raw.rename(columns={"arxiv_id": "paper_id"}).copy()`, "The notebook copies the downloaded table and gives the identifier a consistent name. This line does not filter or sample the papers."],
  cloud: ["Notebook cell 5 · de-duplicating", `df = df.drop_duplicates("paper_id")
df["title_key"] = df["title"].str.lower().str.replace(r"[^a-z0-9]+", " ", regex=True).str.strip()
df = df.sort_values("source").drop_duplicates("title_key", keep="first")   # 'arxiv' sorts before 'openalex'`, "The first line removes repeated IDs. The next two normalize titles and remove cross-source duplicates, preferring arXiv because of the source sort."],
  source: ["Notebook cell 5 · preserving the record source", `df["source_label"] = df["source"].map({"arxiv": "arXiv", "openalex": "OpenAlex"})`, "This maps the stored source values to readable labels, allowing the notebook to compare arXiv and OpenAlex records separately."],
  coverage: ["Notebook cell 5 · retaining missing country data", `df["has_country"] = df["country"].notna()
df["coverage"] = np.where(df["has_country"], "Country documented", "Not documented")`, "The first line flags whether a country exists. The second explicitly labels both cases, so missing geography stays visible rather than being mistaken for zero."],
  eras: ["Notebook cell 5 · labeling collection periods", `def era(y):
    if y <= 2015: return "Backfill 1991–2015"
    if y <= 2025: return "Sparse 2016–2025"
    return "2026 (partial, to Nov 29)"`, "This assigns each publication year to a collection period. The final label explicitly marks the 2026 snapshot as partial."],
  v1: ["Notebook cell 13 · rejected prototype", `v1 = df.groupby("year").size().reindex(range(1991, 2027), fill_value=0).reset_index(name="papers")`, "The prototype groups counts by year only, so its line does not distinguish the collection gap or collection periods. The notebook itself labels this chart misleading."],
  revised: ["Notebook cell 18 · breaking the timeline by period", `        est="sum(papers)", groupby=["year", "era"]
    ).mark_line(point=alt.OverlayMarkDef(size=45, filled=True), color=BLUE, strokeWidth=2.2).encode(`, "The aggregation groups by both year and collection era. The chart then draws the line, so periods remain separate instead of bridging the gap."],
  backfill: ["Notebook cell 35 · comparing period topic shares", `tb, tn = shares(back, "primary_category"), shares(now, "primary_category")`, "This computes topic shares separately for the backfill and 2026. On this slide, the first result (`tb`) is the one being discussed."],
  y2026: ["Notebook cell 35 · selecting the 2026 collection", `back, now = df[df.era == ERA_ORDER[0]], df[df.era == ERA_ORDER[2]]`, "This selects backfill and 2026 records using the notebook's period labels. The 2026 subset is partial, not a full-year sample."],
  "time-design": ["Notebook cell 18 · timeline marks and grouping", `        detail="era:N",`, "The detail channel separates line paths by era. Nearby lines in the same notebook cell map year to x and collected-paper count to y."],
  "t-all": ["Notebook cell 35 · calculating topic shares", `def shares(frame, col):
    s = frame.groupby(col).size(); return (s / s.sum()).sort_values(ascending=False)`, "The helper groups a subset by the requested column, divides each count by the subset total, and sorts the resulting shares from largest to smallest."],
  "t-back": ["Notebook cell 35 · backfill and 2026 topic shares", `tb, tn = shares(back, "primary_category"), shares(now, "primary_category")`, "The first returned series, `tb`, is the backfill topic distribution; it is calculated using the shared percentage helper."],
  "t-2026": ["Notebook cell 35 · backfill and 2026 topic shares", `tb, tn = shares(back, "primary_category"), shares(now, "primary_category")`, "The second returned series, `tn`, is the 2026 topic distribution. Comparing it with `tb` describes a difference between collection periods, not necessarily a change in all CS research."],
  "t-design": ["Notebook cell 20 · ranking the 15 largest topics", `    ).transform_window(rank="rank()", sort=[alt.SortField("est", order="descending")]).transform_filter("datum.rank <= 15").mark_bar().encode(`, "This ranks aggregated topic totals in descending order and filters the display to the top 15 before drawing bars."],
  "c-era": ["Notebook cell 6 · measuring country coverage by period", `summary = (df.groupby("era").agg(papers=("paper_id", "size"),
                                 pct_country=("has_country", "mean"),`, "Grouping by era counts papers and averages the true/false country flag. The mean is the documented-country share for each collection period."],
  "c-src": ["Notebook cell 6 · measuring country coverage by source", `print("Country documented, by source:", (df.groupby("source_label").has_country.mean() * 100).round(1).to_dict())`, "The notebook averages the country-present flag by source and converts it to a percentage, showing that affiliation coverage differs between arXiv and OpenAlex."],
  "c-design": ["Notebook cell 22 · calculating coverage shares", `    ).transform_joinaggregate(total="sum(est)", groupby=["era"]).transform_calculate(share="datum.est / datum.total")`, "For each era, this calculates the total paper count and divides each coverage segment by that total. The resulting shares form a 100% stacked bar."],
  "m-back": ["Notebook cell 35 · countries in the two periods", `cb, cn = shares(back[back.has_country], "country"), shares(now[now.has_country], "country")`, "The first series, `cb`, ranks countries only among backfill papers that have a documented country. Papers without a country are not in the map denominator."],
  "m-2026": ["Notebook cell 35 · countries in the two periods", `cb, cn = shares(back[back.has_country], "country"), shares(now[now.has_country], "country")`, "The second series, `cn`, ranks documented countries in 2026. The code filters to known countries, so interpret this alongside the separate coverage percentage."],
  "m-arxiv": ["Notebook cell 35 · isolating documented arXiv papers", `now_arx = now[(now.source == "arxiv") & now.has_country]`, "This restricts the 2026 comparison to arXiv records that have a country. Its small subset is why the slide warns that the source-only map has limited coverage."],
  "m-design": ["Notebook cell 24 · filtering map marks", `    bubbles = linked(True, True).transform_filter(
        "datum.has_country == 1").transform_aggregate(est="sum(papers)", groupby=["country", "lat", "lon"]
    ).mark_circle(color=BLUE, opacity=0.65, stroke="white", strokeWidth=0.8).encode(`, "The map filters out records with no documented country, aggregates the rest by country coordinates, then draws proportional circles."],
  "i-back": ["Notebook cell 26 · filtering and grouping institutions", `    inst = linked(True, True).transform_filter(
        "isValid(datum.institution_clean)").transform_aggregate(est="sum(papers)", groupby=["institution_clean", "country"]
    ).transform_window(rank="row_number()", sort=[alt.SortField("est", order="descending")]).transform_filter("datum.rank <= 15").mark_bar(color=BLUE).encode(`, "This removes records without a cleaned institution name, sums records by institution and country, and ranks the results for the bar chart."],
  "i-2026": ["Notebook cell 26 · ranking documented institutions", `    ).transform_window(rank="row_number()", sort=[alt.SortField("est", order="descending")]).transform_filter("datum.rank <= 15").mark_bar(color=BLUE).encode(`, "After the institution totals are calculated, this ranks them in descending order and keeps the first 15. The active year filter selects the 2026 subset."],
  "i-design": ["Notebook cell 26 · showing the top 15 institutions", `    ).transform_window(rank="row_number()", sort=[alt.SortField("est", order="descending")]).transform_filter("datum.rank <= 15").mark_bar(color=BLUE).encode(`, "The window transform assigns ranks from paper counts, and the next filter limits the view to the 15 highest-ranked institutions."],
  explore: ["Notebook cell 16 · linked source, year, and topic controls", `src_filter = "src == 'All' || datum.source_label == src"
years = alt.selection_interval(name="years", encodings=["x"])
topic = alt.selection_point(name="topic", fields=["primary_category"], on="click", clear="dblclick")`, "These are the notebook's source filter, drag interval on the x-axis, and topic click selection. Together they let one choice filter the coordinated views."],
  process: ["Notebook cell 31 · reviewer feedback remains unfilled", `feedback_log = [
    # {"reviewer": "Reviewer 1 (CS undergrad)", "task": "R3", "observation": "...", "change_made": "...", "why": "..."},
    # {"reviewer": "Reviewer 2 (non-CS)",       "task": "R2", "observation": "...", "change_made": "...", "why": "..."},
]`, "The notebook keeps the feedback list empty until real review notes are entered. Do not present the commented examples as actual reviewer feedback."],
  ethics: ["Notebook cell 6 · checking multi-category papers", `print("Multi-category papers:", f"{(df.categories.apply(len) > 1).mean():.0%}")`, "This calculates the share of records with more than one category. It supports the limitation that using only the primary category omits secondary topics."],
  close: ["Notebook cell 35 · comparing collection totals", `print(f"   {df.year.between(2016, 2025).sum():,} papers for 2016–2025 vs {(df.year == 2026).sum():,} for 2026 alone.")`, "These counts quantify how sparse the intervening decade is relative to the partial 2026 import. The comparison supports a claim about this dataset's collection history, not research volume overall."]
};

function attachStepCode() {
  document.querySelectorAll(".step[data-step]").forEach(step => {
    const example = STEP_CODE[step.dataset.step];
    if (!example) return;
    const details = document.createElement("details");
    details.className = "step-code";
    const summary = document.createElement("summary");
    summary.textContent = "Show code for this step";
    const label = document.createElement("p");
    label.className = "step-code__label";
    label.textContent = example[0];
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = example[1];
    pre.append(code);
    details.append(summary, label, pre);
    const notes = step.querySelector(":scope > aside.notes");
    step.insertBefore(details, notes || null);
    if (notes) {
      const cue = document.createElement("p");
      const lead = document.createElement("b");
      lead.textContent = "Code cue: ";
      cue.append(lead, document.createTextNode(example[2]));
      notes.append(cue);
    }
  });
}
attachStepCode();

const tip = document.getElementById("tip");
function showTip(ev, html) {
  tip.innerHTML = html; tip.hidden = false;
  const pad = 14, r = tip.getBoundingClientRect();
  let x = ev.clientX + pad, y = ev.clientY + pad;
  if (x + r.width > innerWidth - 8) x = ev.clientX - r.width - pad;
  if (y + r.height > innerHeight - 8) y = ev.clientY - r.height - pad;
  tip.style.left = x + "px"; tip.style.top = y + "px";
}
const hideTip = () => (tip.hidden = true);

Promise.all([d3.json("data/papers.json"), d3.json("data/world.json")]).then(([D, world]) => {
  // rows: [year, cat, src, country(-1), inst(-1), count]
  const R = D.rows.map(r => ({ y: r[0], c: r[1], s: r[2], k: r[3], i: r[4], n: r[5], e: ERA(r[0]) }));
  const cats = D.cats, ctry = D.countries, insts = D.insts;
  const land = topojson.feature(world, world.objects.countries);
  const sum = rows => d3.sum(rows, d => d.n);
  const by = (rows, key) => d3.rollups(rows, sum, key);

  const chartBox = svg => {
    const el = svg.node(), b = el.getBoundingClientRect();
    return { w: Math.max(120, b.width), h: Math.max(100, b.height) };
  };
  const isNarrow = () => innerWidth < 900;
  const catName = (i, short) => {
    const c = cats[i]; if (!short) return `${c.label} (${c.code})`;
    const L = typeof short === "number" ? short : 24; return c.label.length > L ? c.label.slice(0, L - 1) + "…" : c.label;
  };

  /* ============ CHAPTER 1: unit dots on canvas ============ */
  const dots = (() => {
    const canvas = document.getElementById("dotCanvas"), ctx = canvas.getContext("2d");
    const labels = document.getElementById("dotLabels");
    // one dot per UNIT papers per (src, documented, era) group
    const groups = d3.rollups(R, sum, d => d.s, d => (d.k >= 0 ? 1 : 0), d => d.e);
    let list = [];
    groups.forEach(([s, a]) => a.forEach(([doc, b]) => b.forEach(([e, n]) => {
      for (let j = 0; j < Math.round(n / UNIT); j++) list.push({ s, doc, e, rnd: Math.random() });
    })));
    list = d3.shuffle(list);
    let W = 0, H = 0, layout = "cloud", tm = null, color = false;
    function size() {
      const dpr = devicePixelRatio || 1, b = canvas.getBoundingClientRect();
      W = b.width; H = b.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const area = () => isNarrow() ? { x0: 12, x1: W - 12, y0: 70, y1: H * 0.58 } : { x0: Math.min(520, W * 0.42), x1: W - 40, y0: 80, y1: H - 50 };
    function sunflower(n, cx, cy, sp) { const out = []; for (let i = 0; i < n; i++) { const r = sp * Math.sqrt(i + 0.5), t = i * 2.39996; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return out; }
    function target(kind) {
      const A = area(), cw = A.x1 - A.x0, ch = A.y1 - A.y0, lab = [];
      let groupsOf, keys, names;
      if (kind === "cloud" || kind === "hero") { groupsOf = () => 0; keys = [0]; names = null; }
      else if (kind === "source" || kind === "coverage") { groupsOf = d => d.s; keys = [0, 1]; names = SRC_NAMES; }
      else { groupsOf = d => d.e; keys = [0, 1, 2]; names = ERA_NAMES; }
      const members = keys.map(k => list.filter(d => groupsOf(d) === k));
      // order documented first so blue sits in the core
      members.forEach(m => m.sort((a, b) => (kind === "cloud" || kind === "hero" ? a.rnd - b.rnd : b.doc - a.doc || a.rnd - b.rnd)));
      const maxN = d3.max(members, m => m.length);
      const slots = keys.length, slotW = cw / slots;
      const sp = Math.min(slotW * 0.46, ch * 0.42) / Math.sqrt(maxN);
      members.forEach((m, gi) => {
        const cx = A.x0 + slotW * (gi + 0.5), cy = A.y0 + ch * 0.5;
        const pts = sunflower(m.length, cx, cy, sp);
        m.forEach((d, j) => { d.tx = pts[j][0]; d.ty = pts[j][1]; });
        if (names) {
          const papers = sum(R.filter(r => (kind === "eras" ? r.e : r.s) === keys[gi]));
          const doc = sum(R.filter(r => (kind === "eras" ? r.e : r.s) === keys[gi] && r.k >= 0));
          const rad = sp * Math.sqrt(m.length);
          lab.push({ x: cx, y: cy + rad + 14, t: names[gi], sub: `${fmt(papers)} papers` + (kind !== "source" ? ` · ${pct(doc / papers)} with a country` : "") });
        }
      });
      return { lab, r: Math.max(1.2, Math.min(3.2, sp * 0.62)) };
    }
    let rad = 2;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const d of list) { ctx.fillStyle = color ? (d.doc ? C.blue : C.grey) : "#8a97a3"; ctx.beginPath(); ctx.arc(d.x, d.y, rad, 0, 6.283); ctx.fill(); }
    }
    function go(kind) {
      layout = kind; const t = target(kind);
      color = kind === "coverage" || kind === "eras";
      labels.innerHTML = t.lab.map(l => `<div class="dl" style="left:${l.x}px;top:${l.y}px"><b>${l.t}</b><span>${l.sub}</span></div>`).join("");
      const r0 = rad, r1 = t.r;
      list.forEach(d => { d.fx = d.x ?? d.tx; d.fy = d.y ?? d.ty; });
      if (tm) tm.stop();
      if (!DUR) { list.forEach(d => { d.x = d.tx; d.y = d.ty; }); rad = r1; draw(); return; }
      tm = d3.timer(el => {
        const T = Math.min(1, el / 1100);
        list.forEach(d => { const k = d3.easeCubicInOut(Math.max(0, Math.min(1, T * 1.35 - d.rnd * 0.35))); d.x = d.fx + (d.tx - d.fx) * k; d.y = d.fy + (d.ty - d.fy) * k; });
        rad = r0 + (r1 - r0) * T; draw();
        if (T >= 1) tm.stop();
      });
    }
    // idle breathing in hero/cloud so the opening never freezes
    if (!REDUCED) d3.interval(() => { if ((layout === "cloud" || layout === "hero") && !(tm && tm._call)) { const t = performance.now() / 1000; list.forEach((d, j) => { d.x = d.tx + Math.sin(t * 0.8 + j) * 1.4; d.y = d.ty + Math.cos(t * 0.7 + j * 1.3) * 1.4; }); draw(); } }, 50);
    size(); list.forEach(d => { d.x = d.tx = area().x0 + Math.random() * 10; d.y = d.ty = H / 2; });
    return { step: s => go(s === "hero" ? "cloud" : s), resize: () => { size(); go(layout); } };
  })();

  /* ============ CHAPTER 2: timeline ============ */
  const time = (() => {
    const svg = d3.select("#timeSvg"), g = svg.append("g");
    const years = d3.range(1991, 2027);
    const counts = new Map(by(R, d => d.y));
    const series = years.map(y => ({ y, n: counts.get(y) || 0, e: ERA(y) }));
    let state = "v1";
    function render(st) {
      state = st;
      const { w, h } = chartBox(svg), M = isNarrow() ? { l: 52, r: 14, t: 110, b: 40 } : { l: Math.min(560, w * 0.44) + 40, r: 40, t: 140, b: 56 };
      if (isNarrow()) { M.b = h * 0.42 + 30; }
      svg.attr("viewBox", `0 0 ${w} ${h}`);
      const x = d3.scaleLinear([1990.5, 2026.5], [M.l, w - M.r]);
      const y = d3.scaleLinear([0, d3.max(series, d => d.n) * 1.08], [h - M.b, M.t]);
      g.selectAll("*").interrupt();
      // gap band
      const band = g.selectAll("rect.gapband").data([0]).join("rect").attr("class", "gapband").attr("fill", C.gap)
        .attr("x", x(2015.5)).attr("width", x(2025.5) - x(2015.5)).attr("y", M.t - 20).attr("height", h - M.b - M.t + 20);
      band.transition().duration(DUR).attr("opacity", st === "v1" ? 0 : 1);
      g.selectAll("text.gaplabel").data([0]).join("text").attr("class", "gaplabel ann").attr("text-anchor", "middle")
        .attr("x", x(2020.5)).attr("y", y(d3.max(series, d => d.n) * 0.5)).html(`<tspan x="${x(2020.5)}">Collection gap</tspan><tspan x="${x(2020.5)}" dy="16">2016–2025,</tspan><tspan x="${x(2020.5)}" dy="16">not collected</tspan>`)
        .transition().duration(DUR).attr("opacity", st === "v1" ? 0 : 1);
      // axes
      g.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`)
        .call(d3.axisBottom(x).tickValues(isNarrow() ? [1995, 2005, 2015, 2026] : [1991, 1995, 2000, 2005, 2010, 2015, 2020, 2026]).tickFormat(d3.format("d")).tickSizeOuter(0));
      g.selectAll("g.ya").data([0]).join("g").attr("class", "ya axis").attr("transform", `translate(${M.l},0)`)
        .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format("~s")).tickSize(-(w - M.l - M.r))).call(a => a.select(".domain").remove());
      g.selectAll("text.ytitle").data([0]).join("text").attr("class", "ytitle axis-title").attr("x", M.l).attr("y", M.t - 44).text("Papers in the collection, by publication year");
      // v1 continuous line vs revised segmented line
      const lineAll = d3.line().x(d => x(d.y)).y(d => y(d.n));
      g.selectAll("path.v1").data([series]).join("path").attr("class", "v1").attr("fill", "none").attr("stroke", "#9a958b").attr("stroke-width", 2.2).attr("d", lineAll)
        .transition().duration(DUR).attr("opacity", st === "v1" ? 1 : 0);
      const segs = [0, 1, 2].map(e => series.filter(d => d.e === e));
      const hl = st === "backfill" ? 0 : st === "y2026" ? 2 : null;
      const segSel = g.selectAll("path.seg").data(segs).join("path").attr("class", "seg").attr("fill", "none").attr("stroke-width", 2.6).attr("stroke-linejoin", "round").attr("d", lineAll);
      segSel.transition().duration(DUR).attr("opacity", st === "v1" ? 0 : 1).attr("stroke", (d, i) => (hl === null || hl === i ? C.blue : C.pale));
      g.selectAll("circle.pt").data(series).join("circle").attr("class", "pt").attr("r", d => (d.y === 2026 ? 5 : 3)).attr("cx", d => x(d.y)).attr("cy", d => y(d.n))
        .on("mousemove", (ev, d) => showTip(ev, `<b>${d.y}</b><br>${fmt(d.n)} papers<br><span>${ERA_NAMES[d.e]}</span>`)).on("mouseleave", hideTip)
        .transition().duration(DUR).attr("fill", d => (st === "v1" ? "#9a958b" : hl === null || hl === d.e ? C.blue : C.pale));
      // annotations
      const ann = [
        { id: "a15", show: ["backfill", "time-design"].includes(st), x: x(2015) + 10, y: y(series.find(d => d.y === 2015).n) - 4, a: "start", t: ["2015 is partial:", "the backfill stopped mid-year"] },
        { id: "a26", show: ["y2026", "time-design"].includes(st), x: x(2026) - 12, y: y(series.find(d => d.y === 2026).n) + 6, a: "end", t: [`2026: ${fmt(counts.get(2026))} papers so far,`, "mostly from the daily import", "that began in October 2026"] },
        { id: "av1", show: st === "v1", x: x(2021), y: y(series.find(d => d.y === 2026).n * 0.55), a: "middle", t: ["Prototype v1: looks like", "a flatline, then a boom"] },
      ];
      g.selectAll("text.note").data(ann, d => d.id).join("text").attr("class", d => "note ann " + (d.id === "av1" ? "ann--muted" : "")).attr("text-anchor", d => d.a)
        .attr("x", d => d.x).attr("y", d => d.y).html(d => d.t.map((s, i) => `<tspan x="${d.x}" dy="${i ? 16 : 0}">${s}</tspan>`).join(""))
        .transition().duration(DUR).attr("opacity", d => (d.show ? 1 : 0));
    }
    return { step: s => render(s), resize: () => render(state) };
  })();

  /* ============ CHAPTER 3: topic ranking ============ */
  const topics = (() => {
    const svg = d3.select("#topicSvg"), g = svg.append("g");
    const shareFor = filt => { const rows = R.filter(filt), tot = sum(rows); return by(rows, d => d.c).map(([c, n]) => ({ c, n, s: n / tot })).sort((a, b) => b.n - a.n); };
    const SETS = { "t-all": shareFor(() => true), "t-back": shareFor(d => d.e === 0), "t-2026": shareFor(d => d.e === 2) };
    const HL = { "t-back": new Set([cats.findIndex(c => c.code === "cs.IT")]), "t-2026": new Set(["cs.LG", "cs.AI", "cs.CV"].map(k => cats.findIndex(c => c.code === k))) };
    const TITLE = { "t-all": "All collected papers", "t-back": "Backfill, 1991–2015", "t-2026": "2026" };
    let state = "t-all";
    function render(st) {
      state = st; const key = SETS[st] ? st : "t-2026"; const data = SETS[key].slice(0, 10); const hl = HL[key];
      const { w, h } = chartBox(svg), narrow = isNarrow();
      const M = narrow ? { l: 150, r: 46, t: 100, b: h * 0.42 } : { l: Math.min(560, w * 0.44) + 270, r: 70, t: 120, b: 50 };
      svg.attr("viewBox", `0 0 ${w} ${h}`);
      const x = d3.scaleLinear([0, 0.2], [M.l, w - M.r]);
      const y = d3.scaleBand(data.map(d => d.c), [M.t, h - M.b]).padding(0.22);
      g.selectAll("text.ttl").data([0]).join("text").attr("class", "ttl axis-title").attr("x", M.l).attr("y", M.t - 30).text(`Share of papers by primary topic · ${TITLE[key]}`);
      g.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`).call(d3.axisBottom(x).ticks(4).tickFormat(pct).tickSize(-(h - M.b - M.t))).call(a => a.select(".domain").remove());
      const rows = g.selectAll("g.bar").data(data, d => d.c).join(
        en => { const r = en.append("g").attr("class", "bar").attr("transform", d => `translate(0,${y(d.c)})`).attr("opacity", 0);
          r.append("rect").attr("x", M.l).attr("height", y.bandwidth()).attr("width", 0); r.append("text").attr("class", "lab").attr("text-anchor", "end").attr("x", M.l - 10); r.append("text").attr("class", "val"); return r; },
        up => up, ex => ex.transition().duration(DUR / 2).attr("opacity", 0).remove());
      rows.on("mousemove", (ev, d) => showTip(ev, `<b>${catName(d.c)}</b><br>${fmt(d.n)} papers · ${pct(d.s)} of ${TITLE[key]}`)).on("mouseleave", hideTip);
      rows.transition().duration(DUR).attr("transform", d => `translate(0,${y(d.c)})`).attr("opacity", 1);
      rows.select("rect").transition().duration(DUR).attr("height", y.bandwidth()).attr("width", d => x(d.s) - M.l).attr("fill", d => (!hl || hl.has(d.c) ? C.blue : C.pale));
      rows.select("text.lab").attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => narrow ? catName(d.c, Math.floor((M.l - 14) / 7.4)) : catName(d.c)).attr("font-weight", d => (hl && hl.has(d.c) ? 600 : 400));
      rows.select("text.val").attr("y", y.bandwidth() / 2).attr("dy", "0.35em").transition().duration(DUR).attr("x", d => x(d.s) + 6).text(d => pct(d.s));
    }
    return { step: s => render(s), resize: () => render(state) };
  })();

  /* ============ CHAPTER 4: coverage ============ */
  const coverage = (() => {
    const svg = d3.select("#covSvg"), g = svg.append("g");
    const share = filt => { const rows = R.filter(filt), t = sum(rows), d = sum(rows.filter(r => r.k >= 0)); return { d, t, s: t ? d / t : 0 }; };
    const groupsEra = ERA_NAMES.map((nm, e) => ({ id: "e" + e, grp: "By collection period", nm, ...share(r => r.e === e) }));
    const groupsSrc = SRC_NAMES.map((nm, s) => ({ id: "s" + s, grp: "By record source", nm, ...share(r => r.s === s) }));
    let state = "c-era";
    function render(st) {
      state = st; const showSrc = st !== "c-era"; const data = [...groupsEra, ...groupsSrc];
      const { w, h } = chartBox(svg), narrow = isNarrow();
      const M = narrow ? { l: 128, r: 20, t: 120, b: h * 0.42 } : { l: Math.min(560, w * 0.44) + 200, r: 60, t: 170, b: 80 };
      svg.attr("viewBox", `0 0 ${w} ${h}`);
      const x = d3.scaleLinear([0, 1], [M.l, w - M.r]);
      const ys = [], bh = Math.min(46, (h - M.t - M.b) / 7.5); let yy = M.t;
      data.forEach((d, i) => { if (i === 3) yy += bh * 1.6; ys.push(yy); yy += bh * 1.35; });
      g.selectAll("text.ttl").data([0]).join("text").attr("class", "ttl axis-title").attr("x", M.l).attr("y", M.t - 44).text("Share of papers with a documented country");
      g.selectAll("text.grp").data(["By collection period", "By record source"]).join("text").attr("class", "grp ann").attr("x", M.l).attr("y", (d, i) => (i ? ys[3] : ys[0]) - 10).text(d => d)
        .transition().duration(DUR).attr("opacity", (d, i) => (i && !showSrc ? 0 : 1));
      const legend = g.selectAll("g.leg").data([0]).join("g").attr("class", "leg").attr("transform", `translate(${M.l},${M.t - 30})`);
      legend.selectAll("rect").data([C.blue, C.grey]).join("rect").attr("x", (d, i) => i * 170).attr("y", -10).attr("width", 12).attr("height", 12).attr("fill", d => d);
      legend.selectAll("text").data(["Country documented", "Not documented"]).join("text").attr("class", "ann").attr("x", (d, i) => i * 170 + 18).attr("y", 0).text(d => d);
      const rows = g.selectAll("g.cv").data(data, d => d.id).join(en => { const r = en.append("g").attr("class", "cv"); r.append("rect").attr("class", "bg"); r.append("rect").attr("class", "fg"); r.append("text").attr("class", "lab").attr("text-anchor", "end"); r.append("text").attr("class", "val"); return r; });
      rows.attr("transform", (d, i) => `translate(0,${ys[i]})`).on("mousemove", (ev, d) => showTip(ev, `<b>${d.nm}</b><br>${fmt(d.d)} of ${fmt(d.t)} papers list a country (${pct(d.s)})`)).on("mouseleave", hideTip);
      rows.transition().duration(DUR).attr("opacity", d => (d.id[0] === "s" && !showSrc ? 0 : 1));
      rows.select("rect.bg").attr("x", M.l).attr("width", x(1) - M.l).attr("height", bh).attr("fill", C.grey);
      rows.select("rect.fg").attr("x", M.l).attr("height", bh).attr("fill", C.blue).transition().duration(DUR).attr("width", d => x(d.s) - M.l);
      rows.select("text.lab").attr("x", M.l - 10).attr("y", bh / 2).attr("dy", "0.35em").text(d => d.nm);
      rows.select("text.val").attr("y", bh / 2).attr("dy", "0.35em").attr("x", d => x(d.s) + 8).text(d => (d.t ? pct(d.s) : "—"));
    }
    return { step: s => render(s), resize: () => render(state) };
  })();

  /* ============ CHAPTER 5: map ============ */
  const map = (() => {
    const svg = d3.select("#mapSvg"), g = svg.append("g"), gl = g.append("g"), gc = g.append("g"), gt = g.append("g"), gk = g.append("g");
    const SEL = { "m-back": [d => d.e === 0, "Backfill 1991–2015 · all sources"], "m-2026": [d => d.e === 2, "2026 · all sources"], "m-arxiv": [d => d.e === 2 && d.s === 0, "2026 · arXiv only"] };
    let state = "m-back";
    function render(st) {
      state = st; const key = SEL[st] ? st : "m-arxiv"; const [f, title] = SEL[key];
      const rows = R.filter(d => f(d) && d.k >= 0), tot = sum(rows);
      const data = by(rows, d => d.k).map(([k, n]) => ({ k, n, s: n / tot })).sort((a, b) => b.n - a.n);
      const { w, h } = chartBox(svg), narrow = isNarrow();
      const box = narrow ? [[8, 110], [w - 8, h * 0.56]] : [[Math.min(560, w * 0.44) + 20, 140], [w - 20, h - 30]];
      svg.attr("viewBox", `0 0 ${w} ${h}`);
      const proj = d3.geoEqualEarth().fitExtent(box, { type: "Sphere" }), path = d3.geoPath(proj);
      gl.selectAll("path").data(land.features).join("path").attr("d", path).attr("fill", C.land).attr("stroke", "#fff").attr("stroke-width", 0.5);
      const rMax = narrow ? 34 : 62, r = d3.scaleSqrt([0, 0.4], [0, rMax]);
      const pos = d => proj([ctry[d.k].lon, ctry[d.k].lat]);
      gc.selectAll("circle").data(data, d => d.k).join(en => en.append("circle").attr("r", 0).attr("cx", d => pos(d)[0]).attr("cy", d => pos(d)[1]), up => up, ex => ex.transition().duration(DUR).attr("r", 0).remove())
        .attr("fill", C.blue).attr("fill-opacity", 0.55).attr("stroke", "#fff").attr("stroke-width", 0.8)
        .on("mousemove", (ev, d) => showTip(ev, `<b>${ctry[d.k].name}</b><br>${fmt(d.n)} papers · ${pct(d.s)} of documented<br><span>${title}</span>`)).on("mouseleave", hideTip)
        .transition().duration(DUR).attr("cx", d => pos(d)[0]).attr("cy", d => pos(d)[1]).attr("r", d => r(d.s));
      const placed = [], top = [];
      data.slice(0, 8).forEach(d => { const [px, py] = pos(d), ly = py - r(d.s) - 6, lw = (ctry[d.k].name.length + 4) * 6.6;
        if (top.length < 5 && !placed.some(q => Math.abs(q[0] - px) < (q[2] + lw) / 2 && Math.abs(q[1] - ly) < 15)) { placed.push([px, ly, lw]); top.push(d); } });
      gt.selectAll("text").data(top, d => d.k).join("text").attr("class", "maplab").attr("text-anchor", "middle")
        .text(d => `${ctry[d.k].name} ${pct(d.s)}`).transition().duration(DUR).attr("x", d => pos(d)[0]).attr("y", d => pos(d)[1] - r(d.s) - 6);
      gk.selectAll("text.ttl").data([0]).join("text").attr("class", "ttl axis-title").attr("x", box[0][0]).attr("y", box[0][1] - 36).text(narrow ? title : `Share of papers with a documented country · ${title}`);
      gk.selectAll("text.sub").data([0]).join("text").attr("class", "sub ann").attr("x", box[0][0]).attr("y", box[0][1] - 16).text(`${fmt(tot)} papers with a country (${pct(tot / sum(R.filter(f)))} of this selection)`);
      const sb = path.bounds({ type: "Sphere" });
      const leg = gk.selectAll("g.leg").data([0]).join("g").attr("class", "leg").attr("transform", `translate(${sb[0][0] + rMax + 4},${sb[1][1]})`);
      leg.selectAll("circle").data([0.05, 0.15, 0.3]).join("circle").attr("cx", 0).attr("cy", d => -r(d)).attr("r", d => r(d)).attr("fill", "none").attr("stroke", C.muted);
      leg.selectAll("text").data([0.05, 0.15, 0.3]).join("text").attr("class", "ann").attr("x", rMax + 8).attr("y", d => -2 * r(d) + 4).text(d => pct(d));
    }
    return { step: s => render(s), resize: () => render(state) };
  })();

  /* ============ CHAPTER 6: institutions ============ */
  const inst = (() => {
    const svg = d3.select("#instSvg"), g = svg.append("g");
    const top = filt => by(R.filter(d => filt(d) && d.i >= 0), d => d.i).map(([i, n]) => ({ i, n })).sort((a, b) => b.n - a.n).slice(0, 10);
    const SETS = { "i-back": [top(d => d.e === 0), "Backfill 1991–2015"], "i-2026": [top(d => d.e === 2), "2026"] };
    let state = "i-back";
    function render(st) {
      state = st; const [data, title] = SETS[st] || SETS["i-2026"];
      const { w, h } = chartBox(svg), narrow = isNarrow();
      const M = narrow ? { l: 160, r: 50, t: 100, b: h * 0.42 } : { l: Math.min(560, w * 0.44) + 300, r: 70, t: 120, b: 50 };
      svg.attr("viewBox", `0 0 ${w} ${h}`);
      const x = d3.scaleLinear([0, d3.max(data, d => d.n)], [M.l, w - M.r]).nice();
      const y = d3.scaleBand(data.map(d => d.i), [M.t, h - M.b]).padding(0.22);
      g.selectAll("text.ttl").data([0]).join("text").attr("class", "ttl axis-title").attr("x", M.l).attr("y", M.t - 30).text(`Papers with a documented institution · ${title} · top 10`);
      g.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`).call(d3.axisBottom(x).ticks(4).tickSize(-(h - M.b - M.t))).call(a => a.select(".domain").remove());
      const rows = g.selectAll("g.bar").data(data, d => d.i).join(en => { const r = en.append("g").attr("class", "bar").attr("opacity", 0).attr("transform", d => `translate(0,${y(d.i)})`); r.append("rect").attr("x", M.l).attr("width", 0); r.append("text").attr("class", "lab").attr("text-anchor", "end"); r.append("text").attr("class", "val"); return r; }, up => up, ex => ex.transition().duration(DUR / 2).attr("opacity", 0).remove());
      rows.on("mousemove", (ev, d) => showTip(ev, `<b>${insts[d.i]}</b><br>${fmt(d.n)} papers · ${title}`)).on("mouseleave", hideTip);
      rows.transition().duration(DUR).attr("opacity", 1).attr("transform", d => `translate(0,${y(d.i)})`);
      rows.select("rect").attr("height", y.bandwidth()).attr("fill", C.blue).transition().duration(DUR).attr("x", M.l).attr("width", d => x(d.n) - M.l);
      rows.select("text.lab").attr("x", M.l - 10).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => { const s = insts[d.i]; const L = Math.floor((M.l - 14) / 7.4); return s.length > L ? s.slice(0, L - 1) + "…" : s; });
      rows.select("text.val").attr("y", y.bandwidth() / 2).attr("dy", "0.35em").transition().duration(DUR).attr("x", d => x(d.n) + 6).text(d => fmt(d.n));
    }
    return { step: s => render(s), resize: () => render(state) };
  })();

  /* ============ EXPLORER: coordinated views ============ */
  const explore = (() => {
    const F = { src: "all", years: null, topics: new Set() };
    const pass = (d, skip) => (F.src === "all" || d.s === +F.src) && (skip === "years" || !F.years || (d.y >= F.years[0] && d.y <= F.years[1])) && (skip === "topics" || !F.topics.size || F.topics.has(d.c));
    const tSvg = d3.select("#exTime"), bSvg = d3.select("#exTopics"), cSvg = d3.select("#exCov"), mSvg = d3.select("#exMap"), iSvg = d3.select("#exInst");
    const tG = tSvg.append("g"), brushG = tSvg.append("g").attr("class", "brush"), bG = bSvg.append("g"), cG = cSvg.append("g"), mG = mSvg.append("g"), mL = mG.append("g"), mC = mG.append("g"), iG = iSvg.append("g");
    let xT = null, brush = null, silent = false;
    function drawTime() {
      const { w, h } = chartBox(tSvg), M = { l: 46, r: 16, t: 14, b: 26 };
      tSvg.attr("viewBox", `0 0 ${w} ${h}`);
      const rows = R.filter(d => pass(d, "years")), cnt = new Map(by(rows, d => d.y));
      const s = d3.range(1991, 2027).map(y => ({ y, n: cnt.get(y) || 0, e: ERA(y) }));
      xT = d3.scaleLinear([1990.5, 2026.5], [M.l, w - M.r]);
      const y = d3.scaleLinear([0, (d3.max(s, d => d.n) || 1) * 1.1], [h - M.b, M.t]);
      tG.selectAll("rect.gapband").data([0]).join("rect").attr("class", "gapband").attr("fill", C.gap).attr("x", xT(2015.5)).attr("width", xT(2025.5) - xT(2015.5)).attr("y", M.t).attr("height", h - M.b - M.t);
      tG.selectAll("text.gl").data([0]).join("text").attr("class", "gl ann").attr("text-anchor", "middle").attr("x", xT(2020.5)).attr("y", M.t + 14).text("not collected");
      tG.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`).call(d3.axisBottom(xT).tickValues([1991, 2000, 2010, 2015, 2026]).tickFormat(d3.format("d")).tickSizeOuter(0));
      tG.selectAll("g.ya").data([0]).join("g").attr("class", "ya axis").attr("transform", `translate(${M.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format("~s")).tickSize(-(w - M.l - M.r))).call(a => a.select(".domain").remove());
      const line = d3.line().x(d => xT(d.y)).y(d => y(d.n));
      tG.selectAll("path.seg").data([0, 1, 2].map(e => s.filter(d => d.e === e))).join("path").attr("class", "seg").attr("fill", "none").attr("stroke", C.blue).attr("stroke-width", 2).attr("d", line);
      tG.selectAll("circle").data(s).join("circle").attr("r", 2.6).attr("fill", C.blue).attr("cx", d => xT(d.y)).attr("cy", d => y(d.n)).style("pointer-events", "none");
      if (!brush) {
        brush = d3.brushX().on("brush end", ev => {
          if (silent) return;
          if (!ev.selection) F.years = null;
          else { const [a, b] = ev.selection.map(xT.invert); F.years = [Math.max(1991, Math.ceil(a - 0.5)), Math.min(2026, Math.floor(b + 0.5))]; if (F.years[0] > F.years[1]) F.years = null; }
          update("years");
        });
      }
      brush.extent([[M.l, M.t], [w - M.r, h - M.b]]); brushG.call(brush);
      silent = true; brushG.call(brush.move, F.years ? [xT(F.years[0] - 0.5), xT(F.years[1] + 0.5)] : null); silent = false;
    }
    function drawTopics() {
      const { w, h } = chartBox(bSvg), narrow = w < 460, M = { l: narrow ? 120 : 210, r: 54, t: 6, b: 22 };
      bSvg.attr("viewBox", `0 0 ${w} ${h}`);
      const rows = R.filter(d => pass(d, "topics")), data = by(rows, d => d.c).map(([c, n]) => ({ c, n })).sort((a, b) => b.n - a.n).slice(0, 12);
      F.topics.forEach(c => { if (!data.find(d => d.c === c)) data.push({ c, n: sum(rows.filter(r => r.c === c)) }); });
      const x = d3.scaleLinear([0, d3.max(data, d => d.n) || 1], [M.l, w - M.r]), y = d3.scaleBand(data.map(d => d.c), [M.t, h - M.b]).padding(0.18);
      bG.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`).call(d3.axisBottom(x).ticks(3).tickFormat(d3.format("~s")).tickSize(-(h - M.b - M.t))).call(a => a.select(".domain").remove());
      const r = bG.selectAll("g.bar").data(data, d => d.c).join(en => { const g = en.append("g").attr("class", "bar clickable"); g.append("rect"); g.append("text").attr("class", "lab").attr("text-anchor", "end"); g.append("text").attr("class", "val"); return g; });
      r.attr("transform", d => `translate(0,${y(d.c)})`).attr("tabindex", 0).attr("role", "button").attr("aria-pressed", d => F.topics.has(d.c))
        .on("click", (ev, d) => toggle(d.c)).on("keydown", (ev, d) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggle(d.c); } })
        .on("mousemove", (ev, d) => showTip(ev, `<b>${catName(d.c)}</b><br>${fmt(d.n)} papers in current filters<br><span>Click to ${F.topics.has(d.c) ? "remove" : "add"} filter</span>`)).on("mouseleave", hideTip);
      r.select("rect").attr("x", M.l).attr("height", y.bandwidth()).attr("width", d => Math.max(1, x(d.n) - M.l)).attr("fill", d => (!F.topics.size || F.topics.has(d.c) ? C.blue : C.pale));
      r.select("text.lab").attr("x", M.l - 8).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => catName(d.c, Math.floor((M.l - 12) / 7.4))).attr("font-weight", d => (F.topics.has(d.c) ? 600 : 400));
      r.select("text.val").attr("x", d => x(d.n) + 5).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => d3.format(".3~s")(d.n));
    }
    function toggle(c) { F.topics.has(c) ? F.topics.delete(c) : F.topics.add(c); update("topics"); }
    function drawCov() {
      const { w, h } = chartBox(cSvg), M = { l: 150, r: 46, t: 8, b: 8 };
      cSvg.attr("viewBox", `0 0 ${w} ${h}`);
      const rows = R.filter(d => pass(d));
      const data = ERA_NAMES.map((nm, e) => { const rr = rows.filter(d => d.e === e), t = sum(rr), dd = sum(rr.filter(d => d.k >= 0)); return { nm, t, d: dd, s: t ? dd / t : 0 }; });
      const x = d3.scaleLinear([0, 1], [M.l, w - M.r]), y = d3.scaleBand(ERA_NAMES, [M.t, h - M.b]).padding(0.3);
      const r = cG.selectAll("g.cv").data(data).join(en => { const g = en.append("g").attr("class", "cv"); g.append("rect").attr("class", "bg"); g.append("rect").attr("class", "fg"); g.append("text").attr("class", "lab").attr("text-anchor", "end"); g.append("text").attr("class", "val"); return g; });
      r.attr("transform", d => `translate(0,${y(d.nm)})`).on("mousemove", (ev, d) => showTip(ev, `<b>${d.nm}</b><br>${fmt(d.d)} of ${fmt(d.t)} papers list a country`)).on("mouseleave", hideTip);
      r.select(".bg").attr("x", M.l).attr("width", x(1) - M.l).attr("height", y.bandwidth()).attr("fill", d => (d.t ? C.grey : "#f1efea"));
      r.select(".fg").attr("x", M.l).attr("height", y.bandwidth()).attr("fill", C.blue).attr("width", d => x(d.s) - M.l);
      r.select(".lab").attr("x", M.l - 8).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => d.nm);
      r.select(".val").attr("x", d => x(d.s) + 6).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => (d.t ? pct(d.s) : "no papers"));
      const t = sum(rows), dd = sum(rows.filter(d => d.k >= 0));
      document.getElementById("exCovText").innerHTML = `<b>${fmt(t)}</b> papers in this selection · <b>${t ? pct(dd / t) : "0%"}</b> list a country`;
    }
    function drawMap() {
      const { w, h } = chartBox(mSvg); mSvg.attr("viewBox", `0 0 ${w} ${h}`);
      const proj = d3.geoEqualEarth().fitExtent([[4, 4], [w - 4, h - 4]], { type: "Sphere" }), path = d3.geoPath(proj);
      mL.selectAll("path").data(land.features).join("path").attr("d", path).attr("fill", C.land).attr("stroke", "#fff").attr("stroke-width", 0.4);
      const rows = R.filter(d => pass(d) && d.k >= 0), tot = sum(rows), data = by(rows, d => d.k).map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n);
      const r = d3.scaleSqrt([0, d3.max(data, d => d.n) || 1], [0, Math.min(36, w / 16)]);
      mC.selectAll("circle").data(data, d => d.k).join("circle").attr("cx", d => proj([ctry[d.k].lon, ctry[d.k].lat])[0]).attr("cy", d => proj([ctry[d.k].lon, ctry[d.k].lat])[1])
        .attr("r", d => Math.max(1.5, r(d.n))).attr("fill", C.blue).attr("fill-opacity", 0.55).attr("stroke", "#fff").attr("stroke-width", 0.7)
        .on("mousemove", (ev, d) => showTip(ev, `<b>${ctry[d.k].name}</b><br>${fmt(d.n)} papers · ${pct(d.n / tot)} of documented in selection`)).on("mouseleave", hideTip);
    }
    function drawInst() {
      const { w, h } = chartBox(iSvg), M = { l: Math.min(250, w * 0.5), r: 44, t: 6, b: 22 };
      iSvg.attr("viewBox", `0 0 ${w} ${h}`);
      const rows = R.filter(d => pass(d) && d.i >= 0), data = by(rows, d => d.i).map(([i, n]) => ({ i, n })).sort((a, b) => b.n - a.n).slice(0, 10);
      const x = d3.scaleLinear([0, d3.max(data, d => d.n) || 1], [M.l, w - M.r]), y = d3.scaleBand(data.map(d => d.i), [M.t, h - M.b]).padding(0.18);
      iG.selectAll("g.xa").data([0]).join("g").attr("class", "xa axis").attr("transform", `translate(0,${h - M.b})`).call(d3.axisBottom(x).ticks(3).tickSize(-(h - M.b - M.t))).call(a => a.select(".domain").remove());
      const r = iG.selectAll("g.bar").data(data, d => d.i).join(en => { const g = en.append("g").attr("class", "bar"); g.append("rect"); g.append("text").attr("class", "lab").attr("text-anchor", "end"); g.append("text").attr("class", "val"); return g; });
      r.attr("transform", d => `translate(0,${y(d.i)})`).on("mousemove", (ev, d) => showTip(ev, `<b>${insts[d.i]}</b><br>${fmt(d.n)} papers in current filters`)).on("mouseleave", hideTip);
      r.select("rect").attr("x", M.l).attr("height", y.bandwidth()).attr("width", d => x(d.n) - M.l).attr("fill", C.blue);
      const L = Math.floor((M.l - 12) / 7.4);
      r.select(".lab").attr("x", M.l - 8).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => (insts[d.i].length > L ? insts[d.i].slice(0, L - 1) + "…" : insts[d.i]));
      r.select(".val").attr("x", d => x(d.n) + 5).attr("y", y.bandwidth() / 2).attr("dy", "0.35em").text(d => fmt(d.n));
      iG.selectAll("text.empty").data(data.length ? [] : [0]).join("text").attr("class", "empty ann").attr("x", w / 2).attr("y", h / 2).attr("text-anchor", "middle").text("No documented institutions in this selection");
    }
    function summary() {
      const parts = [F.src === "all" ? "All sources" : SRC_NAMES[+F.src] + " only", F.years ? (F.years[0] === F.years[1] ? `${F.years[0]}` : `${F.years[0]}–${F.years[1]}`) : "All years", F.topics.size ? [...F.topics].map(c => cats[c].code).join(", ") : "All topics"];
      document.getElementById("selSummary").textContent = "Showing: " + parts.join(" · ");
    }
    function update(from) { if (from !== "years") drawTime(); else { /* keep brush, redraw nothing on timeline */ } drawTopics(); drawCov(); drawMap(); drawInst(); summary(); }
    document.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => {
      F.src = b.dataset.src; document.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-checked", x === b)); drawTime(); update("src");
    }));
    document.getElementById("resetBtn").addEventListener("click", () => { F.src = "all"; F.years = null; F.topics.clear(); document.querySelectorAll(".seg button").forEach(x => x.setAttribute("aria-checked", x.dataset.src === "all")); drawTime(); update("reset"); });
    const all = () => { drawTime(); update("init"); };
    return { draw: all };
  })();

  /* ============ Scroll + slide controller ============ */
  const handlers = { dots, time, topics, coverage, map, inst };
  const steps = [...document.querySelectorAll(".step")];
  const counter = document.getElementById("slideCount");
  let current = 0;
  function activate(i) {
    current = i; const el = steps[i];
    steps.forEach((s, j) => {
      s.classList.toggle("is-active", j === i);
      const code = s.querySelector(":scope > .step-code");
      if (code) code.open = j === i;
    });
    const ch = el.closest(".chapter");
    if (ch) handlers[ch.dataset.chapter].step(el.dataset.step);
    counter.textContent = `${i + 1} / ${steps.length}`;
    renderNotes();
  }
  const io = new IntersectionObserver(ents => ents.forEach(e => { if (e.isIntersecting) activate(steps.indexOf(e.target)); }), { rootMargin: "-48% 0px -48% 0px" });
  steps.forEach(s => io.observe(s));
  function goTo(i) {
    i = Math.max(0, Math.min(steps.length - 1, i)); const el = steps[i];
    const tall = el.offsetHeight > innerHeight * 0.95;
    const top = el.getBoundingClientRect().top + scrollY - (tall ? 56 : (innerHeight - el.offsetHeight) / 2);
    window.scrollTo({ top, behavior: REDUCED ? "auto" : "smooth" });
    activate(i);
  }
  addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.target.closest("button, [role=button]"))) { e.preventDefault(); goTo(current + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
    else if (e.key === "n" || e.key === "N") toggleNotes();
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(steps.length - 1); }
  });

  /* speaker notes */
  const panel = document.getElementById("notesPanel"), nb = document.getElementById("notesBody"), btn = document.getElementById("notesBtn");
  let t0 = null, timerId = null;
  function renderNotes() {
    if (panel.hidden) return;
    const el = steps[current], n = el.querySelector(":scope > aside.notes, :scope aside.notes");
    const title = el.querySelector("h1, h2");
    document.getElementById("notesTitle").textContent = `Slide ${current + 1} of ${steps.length} · ${title ? title.textContent : ""}`;
    nb.innerHTML = n ? n.innerHTML : "<p>No notes for this slide.</p>";
  }
  function toggleNotes(force) {
    const open = force ?? panel.hidden; panel.hidden = !open; btn.setAttribute("aria-pressed", open); document.body.classList.toggle("notes-open", open);
    if (open && !t0) { t0 = Date.now(); timerId = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); document.getElementById("notesTimer").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }, 1000); }
    renderNotes();
  }
  btn.addEventListener("click", () => toggleNotes());
  document.getElementById("notesClose").addEventListener("click", () => toggleNotes(false));
  if (new URLSearchParams(location.search).has("notes")) toggleNotes(true);

  /* init + resize */
  Object.values(handlers).forEach(hd => hd.resize());
  explore.draw();
  activate(0);
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { Object.values(handlers).forEach(hd => hd.resize()); explore.draw(); }, 150); });
}).catch(err => { console.error(err); document.body.insertAdjacentHTML("afterbegin", `<p class="load-error">The data failed to load. Reload the page to try again.</p>`); });
})();
