/* Draws every chart from window.CHARTS (assets/data.js) as plain HTML and CSS.
   Two forms are used:
     dot matrix  - AUROC on a 40 to 100 axis, one row per method, one track per metric
     paired bars - quantities that start at zero */
(function () {
  const C = window.CHARTS;
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const fmt = (v, d = 1) => v.toFixed(d);
  const DS_KEY = (name) => name.replace(/[^a-z0-9]/gi, "").toLowerCase();

  function legend(items) {
    const box = h("div", "legend");
    items.forEach(([cls, text]) => {
      const s = h("span");
      s.appendChild(h("i", cls));
      s.appendChild(document.createTextNode(text));
      box.appendChild(s);
    });
    return box;
  }

  // The same numbers as a table for screen readers. It is not shown on screen.
  // The wrapper hides it, because a table does not shrink to the 1px width of .sr-only.
  function tableView(head, rows) {
    const wrap = h("div", "sr-only");
    const t = h("table");
    wrap.appendChild(t);
    const tr = h("tr");
    head.forEach((c) => tr.appendChild(h("th", null, c)));
    t.appendChild(tr);
    rows.forEach((r) => {
      const row = h("tr", r.group ? "grp" : null);
      if (r.group) {
        const td = h("td", null, r.group);
        td.colSpan = head.length;
        row.appendChild(td);
      } else r.cells.forEach((c) => row.appendChild(h("td", null, c)));
      t.appendChild(row);
    });
    return wrap;
  }

  /* ---------- dot matrix ---------- */
  function dotMatrix(root, spec, opt = {}) {
    const [d0, d1] = spec.domain;
    const pct = (v) => ((v - d0) / (d1 - d0)) * 100;
    const hasSd = spec.groups.some((g) => g.rows.some((r) => r.sd));
    const datasets = [...new Set(spec.columns.map((c) => c.dataset))];
    const multi = datasets.length > 1;

    if (opt.legend) root.appendChild(legend(opt.legend));

    let toggle = null;
    if (spec.groups.some((g) => g.optional)) {
      const lab = h("label", "toggle");
      toggle = h("input");
      toggle.type = "checkbox";
      lab.appendChild(toggle);
      lab.appendChild(document.createTextNode(opt.toggleText || "Show more"));
      root.appendChild(lab);
    }

    let sw = null;
    if (multi) {
      sw = h("div", "switch");
      sw.setAttribute("role", "group");
      sw.setAttribute("aria-label", "Dataset");
      datasets.forEach((name, i) => {
        const b = h("button", null, name);
        b.type = "button";
        b.dataset.ds = DS_KEY(name);
        b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
        sw.appendChild(b);
      });
      root.appendChild(sw);
    }

    const mx = h("div", "mx stack" + (multi ? " multi" : ""));
    mx.style.setProperty("--cols", spec.columns.length);
    mx.style.setProperty("--pad-r", hasSd ? "84px" : "42px");
    mx.style.setProperty("--nt", spec.ticks.length - 1);
    const dsCells = [];
    const add = (node, col) => {
      if (col) {
        node.dataset.ds = DS_KEY(col.dataset);
        dsCells.push(node);
      }
      mx.appendChild(node);
      return node;
    };

    add(h("div", "mx-sp"));
    spec.columns.forEach((c) => {
      const hd = h("div", "mx-head");
      hd.appendChild(h("b", null, c.metric));
      hd.appendChild(h("span", null, c.dataset));
      add(hd, c);
    });
    add(h("div", "mx-sp"));
    spec.columns.forEach((c) => {
      const ax = h("div", "mx-axis");
      spec.ticks.forEach((t) => {
        const s = h("span", null, String(t));
        s.style.left = pct(t) + "%";
        ax.appendChild(s);
      });
      add(ax, c);
    });

    const optional = [];
    spec.groups.forEach((g) => {
      const nodes = [];
      if (g.name) nodes.push(add(h("div", "mx-group", g.name)));
      g.rows.forEach((r) => {
        const lab = h("div", "mx-label" + (!opt.plainLabels && (r.kind === "ours" || r.kind === "tta") ? " strong" : ""), r.label);
        if (r.sub) lab.appendChild(h("small", null, r.sub));
        nodes.push(add(lab));
        spec.columns.forEach((c, i) => {
          const v = r.v[i];
          const cell = h("div", "mx-cell");
          if (v == null) {
            cell.classList.add("na");
            cell.title = `${r.label}, ${c.dataset} ${c.metric}: no result available`;
          } else {
            const sd = r.sd ? r.sd[i] : null;
            cell.title = `${r.label}, ${c.dataset} ${c.metric}: ${fmt(v)}` + (sd != null ? ` ± ${fmt(sd, 2)}` : "");
            if (d0 < 50 && d1 > 50) {
              const ch = h("span", "chance");
              ch.style.left = pct(50) + "%";
              cell.appendChild(ch);
            }
            const dot = h("span", "dot k-" + r.kind);
            dot.style.left = pct(v) + "%";
            cell.appendChild(dot);
            const val = h("span", "val", fmt(v));
            if (spec.best && r.kind !== "single" && r.kind !== "cross" && v === spec.best[i]) val.classList.add("best");
            if (sd != null) val.appendChild(h("small", null, "±" + fmt(sd, 2)));
            val.style.left = pct(v) + "%";
            cell.appendChild(val);
          }
          nodes.push(add(cell, c));
        });
      });
      if (g.optional) optional.push(...nodes);
    });
    root.appendChild(mx);

    const setDs = (key) => {
      dsCells.forEach((n) => n.classList.toggle("hide-ds", n.dataset.ds !== key));
      if (sw) [...sw.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ds === key)));
    };
    if (multi) {
      setDs(DS_KEY(datasets[0]));
      sw.addEventListener("click", (e) => e.target.dataset.ds && setDs(e.target.dataset.ds));
    }
    if (toggle) {
      const apply = () => optional.forEach((n) => (n.hidden = !toggle.checked));
      toggle.addEventListener("change", apply);
      apply();
    }

    const head = ["Method", ...spec.columns.map((c) => `${c.dataset} ${c.metric}`)];
    const rows = [];
    spec.groups.forEach((g) => {
      if (g.name) rows.push({ group: g.name });
      g.rows.forEach((r) =>
        rows.push({
          cells: [r.label + (r.sub ? ` (${r.sub})` : ""), ...r.v.map((v, i) => (v == null ? "n/a" : fmt(v) + (r.sd ? ` ± ${fmt(r.sd[i], 2)}` : "")))],
        })
      );
    });
    root.appendChild(tableView(head, rows));
  }

  /* ---------- paired bars ---------- */
  function pairedBars(root, spec) {
    root.appendChild(legend([["bar", spec.aName], ["bar ours", spec.bName]]));
    spec.pairs.forEach((p) => {
      const row = h("div", "pb-row");
      row.appendChild(h("div", "pb-label", p.label));
      [
        [p.a, "", spec.aName],
        [p.b, "ours", spec.bName],
      ].forEach(([v, cls, name]) => {
        const tr = h("div", "pb-track");
        tr.title = `${name}, ${p.label}: ${v}${spec.unit === "°" ? "°" : " " + spec.unit}`;
        const w = (v / spec.max) * 100;
        const bar = h("span", "pb-bar " + cls);
        bar.style.width = w + "%";
        const val = h("span", "pb-val " + cls, v.toFixed(spec.decimals) + (spec.unit === "°" ? "°" : ""));
        val.style.left = w + "%";
        tr.appendChild(bar);
        tr.appendChild(val);
        row.appendChild(tr);
      });
      root.appendChild(row);
    });
    root.appendChild(
      tableView(
        ["Comparison", spec.aName, spec.bName],
        spec.pairs.map((p) => ({ cells: [p.label, String(p.a), String(p.b)] }))
      )
    );
  }

  /* ---------- efficiency: latency on a log axis, memory from zero ---------- */
  function efficiency(root, spec) {
    const sec = (ms) => (ms < 1000 ? ms + " ms" : ms < 100000 ? (ms / 1000).toFixed(1) + " s" : Math.round(ms / 1000) + " s");
    const [l0, l1] = spec.logDomain.map(Math.log10);
    const lp = (v) => ((Math.log10(v) - l0) / (l1 - l0)) * 100;
    const grid = h("div", "eff");

    const block = (title, sub, nt, ticks, cellFn) => {
      const b = h("div");
      const t = h("h3", "chart-title", title);
      t.appendChild(h("span", null, sub));
      b.appendChild(t);
      const mx = h("div", "mx");
      mx.style.setProperty("--pad-r", "58px");
      mx.style.setProperty("--nt", nt);
      mx.appendChild(h("div"));
      const ax = h("div", "mx-axis");
      ticks.forEach(([p, text]) => {
        const s = h("span", null, text);
        s.style.left = p + "%";
        ax.appendChild(s);
      });
      mx.appendChild(ax);
      spec.rows.forEach((r) => {
        mx.appendChild(h("div", "mx-label" + (r.kind === "ours" ? " strong" : ""), r.label));
        mx.appendChild(cellFn(r));
      });
      b.appendChild(mx);
      return b;
    };

    grid.appendChild(
      block("End-to-end latency per sample", "log scale", spec.logTicks.length - 1, spec.logTicks.map((t) => [lp(t.v), t.t]), (r) => {
        const cell = h("div", "mx-cell");
        cell.title = `${r.label}: ${r.total.toLocaleString("en-US")} ms total (pre-processing ${r.pre.toLocaleString("en-US")} ms, inference ${r.inf.toLocaleString("en-US")} ms)`;
        const dot = h("span", "dot k-" + (r.kind === "ours" ? "ours" : "unified"));
        dot.style.left = lp(r.total) + "%";
        const val = h("span", "val" + (r.kind === "ours" ? " best" : ""), sec(r.total));
        val.style.left = lp(r.total) + "%";
        cell.appendChild(dot);
        cell.appendChild(val);
        return cell;
      })
    );
    grid.appendChild(
      block("Peak memory", "MB", spec.memTicks.length - 1, spec.memTicks.map((t) => [(t / spec.memMax) * 100, String(t)]), (r) => {
        const cell = h("div", "mx-cell");
        cell.title = `${r.label}: ${r.mem.toLocaleString("en-US")} MB`;
        const w = (r.mem / spec.memMax) * 100;
        const bar = h("span", "bar" + (r.kind === "ours" ? " ours" : ""));
        bar.style.width = w + "%";
        const val = h("span", "val" + (r.kind === "ours" ? " best" : ""), Math.round(r.mem).toLocaleString("en-US"));
        val.style.left = w + "%";
        val.style.marginLeft = "6px";
        cell.appendChild(bar);
        cell.appendChild(val);
        return cell;
      })
    );
    root.appendChild(grid);
    root.appendChild(
      tableView(
        ["Method", "Pre-processing (ms)", "Inference (ms)", "Total (ms)", "Peak memory (MB)"],
        spec.rows.map((r) => ({ cells: [r.label, r.pre, r.inf, r.total, r.mem].map((x) => (typeof x === "number" ? x.toLocaleString("en-US") : x)) }))
      )
    );
  }

  /* ---------- mount ---------- */
  const mount = (name) => document.querySelector(`[data-chart="${name}"]`);

  dotMatrix(mount("main"), C.main, {
    legend: [
      ["d k-ours", "CRU3D-AD"],
      ["d k-tta", "CRU3D-AD with TTA"],
      ["d k-unified", "Other unified methods"],
      ["d k-single", "Single-category methods"],
    ],
    toggleText: "Also show single-category methods (one model per category)",
  });

  dotMatrix(mount("rotation"), C.rotation, {
    legend: [
      ["d k-ours", "CRU3D-AD"],
      ["d k-unified", "Other unified methods"],
      ["d k-single", "Per-category model, own template"],
      ["d k-cross", "Per-category model, other template"],
    ],
  });

  dotMatrix(mount("ablation"), C.ablation, {
    legend: [
      ["d k-ours", "Full model"],
      ["d k-ablate", "One part removed or replaced"],
    ],
  });

  const dt = C.defectTypes;
  const toRows = (flag) =>
    dt.rows.filter((r) => r.synth === flag).map((r) => ({ label: r.label, sub: r.n + " samples", kind: flag ? "ours" : "tta", v: [r.o, r.p] }));
  dotMatrix(
    mount("defectTypes"),
    {
      columns: [
        { dataset: "Anomaly-ShapeNet", metric: "O-AUROC" },
        { dataset: "Anomaly-ShapeNet", metric: "P-AUROC" },
      ],
      domain: dt.domain,
      ticks: dt.ticks,
      groups: [
        { name: "Synthesized during training", rows: toRows(true) },
        { name: "Never synthesized", rows: toRows(false) },
      ],
    },
    { plainLabels: true }
  );

  pairedBars(mount("stability"), C.stability);
  pairedBars(mount("frame"), C.frame);
  efficiency(mount("efficiency"), C.efficiency);
})();
