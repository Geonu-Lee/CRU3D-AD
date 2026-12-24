/* All text that changes per release and every number shown in a chart lives here.
   The numbers are copied from the tables of the paper; the table name is noted
   beside each block so that a later update only has to touch this file. */

window.SITE = {
  venue: "ICLR 2027",
  title: "Learning Canonical Representations for Rotation-Invariant and Unified 3D Anomaly Detection",
  // Order and affiliations follow the camera-ready paper. `affil` is printed as a superscript;
  // * marks the corresponding author. Leave `url` empty for no link.
  authors: [
    { name: "Geonu Lee", affil: "1", url: "" },
    { name: "Kimin Yun", affil: "2", url: "" },
    { name: "YoungJoon Yoo", affil: "1,3*", url: "" },
  ],
  affiliations: [
    "1\u00a0SNUAILAB",
    "2\u00a0Electronics and Telecommunications Research Institute",
    "3\u00a0Chung-Ang University",
  ],
  // Shown on its own line under the affiliations.
  authorNote: "*\u00a0Corresponding author",
  // TODO(links): an empty string renders the button as "coming soon".
  links: {
    paper: "",
    code: "https://github.com/Geonu-Lee/CRU3D-AD",
  },
  // TODO(bibtex): replace with the arXiv BibTeX when it is available.
  bibtex: `@inproceedings{cru3dad2027,
  title     = {Learning Canonical Representations for Rotation-Invariant and Unified 3D Anomaly Detection},
  author    = {Lee, Geonu and Yun, Kimin and Yoo, YoungJoon},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027}
}`,
};

/* kind: "ours" | "tta" | "unified" | "single" | "cross" | "ablate" */
window.CHARTS = {
  /* Table 1 (compare_average.tex). null = no result available. */
  main: {
    columns: [
      { key: "r3d_o", dataset: "Real3D-AD", metric: "O-AUROC" },
      { key: "r3d_p", dataset: "Real3D-AD", metric: "P-AUROC" },
      { key: "asn_o", dataset: "Anomaly-ShapeNet", metric: "O-AUROC" },
      { key: "asn_p", dataset: "Anomaly-ShapeNet", metric: "P-AUROC" },
    ],
    domain: [40, 100],
    ticks: [40, 60, 80, 100],
    groups: [
      {
        name: "Unified: one model for all categories",
        rows: [
          { label: "CRU3D-AD (ours)", kind: "ours", v: [75.5, 85.5, 87.0, 92.1] },
          { label: "CRU3D-AD w/ TTA (ours)", kind: "tta", v: [78.9, 87.0, 89.2, 93.9] },
          { label: "SeDiR", kind: "unified", v: [81.0, 80.6, 93.3, 81.0] },
          { label: "MC3D-AD", kind: "unified", v: [78.2, 76.8, 84.2, 74.8] },
          { label: "PO3AD*", kind: "unified", v: [65.1, 70.5, 77.5, 88.0] },
          { label: "Reg2Inv*", kind: "unified", v: [57.1, 61.8, 54.2, 69.8] },
          { label: "PASDF*", kind: "unified", v: [51.2, 49.5, 54.0, 51.5] },
          { label: "ISMP*", kind: "unified", v: [48.4, 46.7, null, null] },
        ],
      },
      {
        name: "Single: one model per category",
        optional: true,
        rows: [
          { label: "PASDF", kind: "single", v: [80.2, 74.5, 90.0, 89.7] },
          { label: "Reg2Inv", kind: "single", v: [78.0, 87.8, 86.1, 88.2] },
          { label: "ISMP", kind: "single", v: [75.7, 83.6, null, null] },
          { label: "Group3AD", kind: "single", v: [75.1, 73.5, null, null] },
          { label: "Reg3D-AD", kind: "single", v: [70.4, 70.5, 57.2, 66.8] },
        ],
      },
    ],
    // best value per column among the unified rows, as bolded in the paper
    best: [81.0, 87.0, 93.3, 93.9],
  },

  /* Table 3 (rotation_persample.tex). v = mean, sd = std over five rotation seeds. */
  rotation: {
    columns: [
      { key: "r3d_o", dataset: "Real3D-AD", metric: "O-AUROC" },
      { key: "r3d_p", dataset: "Real3D-AD", metric: "P-AUROC" },
      { key: "asn_o", dataset: "Anomaly-ShapeNet", metric: "O-AUROC" },
      { key: "asn_p", dataset: "Anomaly-ShapeNet", metric: "P-AUROC" },
    ],
    domain: [40, 100],
    ticks: [40, 60, 80, 100],
    groups: [
      {
        name: "Unified model, no category information",
        rows: [
          { label: "CRU3D-AD (ours)", kind: "ours", v: [75.4, 85.5, 86.8, 92.1], sd: [0.02, 0.01, 0.15, 0.02] },
          { label: "MC3D-AD†", kind: "unified", v: [73.7, 72.6, 82.6, 66.2], sd: [0.61, 0.18, 0.81, 0.34] },
          { label: "PO3AD*", kind: "unified", v: [60.6, 71.9, 77.3, 87.8], sd: [1.64, 0.65, 1.0, 0.3] },
        ],
      },
      {
        name: "Per-category model, template of the sample's own category",
        rows: [
          { label: "Reg2Inv", kind: "single", v: [82.0, 89.9, 87.7, 92.4], sd: [1.0, 0.29, 0.64, 0.18] },
          { label: "PASDF", kind: "single", v: [73.3, 73.3, 90.9, 89.6], sd: [0.41, 0.11, 1.27, 0.11] },
        ],
      },
      {
        name: "Per-category model, template of another category",
        rows: [
          { label: "Reg2Inv", kind: "cross", v: [54.4, 64.5, 50.8, 60.7], sd: [0.75, 0.63, 0.99, 0.65] },
          { label: "PASDF", kind: "cross", v: [50.1, 48.1, 49.7, 48.9], sd: [0.48, 1.13, 0.84, 1.08] },
        ],
      },
    ],
    best: [75.4, 85.5, 86.8, 92.1],
  },

  /* Table 2 (ablation.tex). */
  ablation: {
    columns: [
      { key: "r3d_o", dataset: "Real3D-AD", metric: "O-AUROC" },
      { key: "r3d_p", dataset: "Real3D-AD", metric: "P-AUROC" },
      { key: "asn_o", dataset: "Anomaly-ShapeNet", metric: "O-AUROC" },
      { key: "asn_p", dataset: "Anomaly-ShapeNet", metric: "P-AUROC" },
    ],
    domain: [40, 100],
    ticks: [40, 60, 80, 100],
    groups: [
      {
        name: "",
        rows: [
          { label: "Full model", kind: "ours", v: [75.5, 85.5, 87.0, 92.1] },
          { label: "Canonicalizer with random weights", kind: "ablate", v: [70.0, 85.4, 79.1, 86.6] },
          { label: "No canonical alignment", kind: "ablate", v: [57.7, 75.1, 74.0, 83.2] },
          { label: "Global attention instead of local", kind: "ablate", v: [44.5, 81.1, 68.3, 91.0] },
          { label: "No synthetic defects", kind: "ablate", v: [49.0, 51.1, 51.4, 46.7] },
        ],
      },
    ],
    best: [75.5, 85.5, 87.0, 92.1],
  },

  /* Appendix table rotation_stability.tex: max - min AUROC over five whole-test-set rotations. */
  stability: {
    unit: "points",
    decimals: 2,
    max: 3.6,
    ticks: [0, 1, 2, 3],
    pairs: [
      { label: "Real3D-AD, O-AUROC", a: 3.38, b: 0.26 },
      { label: "Real3D-AD, P-AUROC", a: 2.06, b: 0.05 },
      { label: "Anomaly-ShapeNet, O-AUROC", a: 2.47, b: 0.16 },
      { label: "Anomaly-ShapeNet, P-AUROC", a: 1.12, b: 0.04 },
    ],
    aName: "MC3D-AD†",
    bName: "CRU3D-AD (ours)",
  },

  /* Section 4.5 and appendix frame analysis: residual angle in degrees. */
  frame: {
    unit: "°",
    decimals: 1,
    max: 72,
    ticks: [0, 20, 40, 60],
    pairs: [
      { label: "Same category, normal test samples (Anomaly-ShapeNet)", a: 27.6, b: 8.2 },
      { label: "Same category, training shapes (Anomaly-ShapeNet)", a: 31.6, b: 12.4 },
      { label: "Same category, training shapes (Real3D-AD)", a: 68.4, b: 46.5 },
      { label: "Normal shape vs. copy with one synthetic defect (Anomaly-ShapeNet)", a: 6.3, b: 2.6 },
      { label: "Normal shape vs. copy with one synthetic defect (Real3D-AD)", a: 2.5, b: 1.0 },
    ],
    aName: "Random weights",
    bName: "Trained canonicalizer (ours)",
  },

  /* Appendix table compare_efficiency.tex, Real3D-AD, max over 100 iterations. */
  efficiency: {
    rows: [
      { label: "CRU3D-AD (ours)", kind: "ours", pre: 415, inf: 111, total: 526, mem: 1197.98 },
      { label: "MC3D-AD", kind: "unified", pre: 46, inf: 1466, total: 1512, mem: 4011.95 },
      { label: "Reg2Inv", kind: "single", pre: 146, inf: 97626, total: 97772, mem: 3145.26 },
      { label: "PASDF", kind: "single", pre: 2405, inf: 579807, total: 582212, mem: 2695.28 },
    ],
    logDomain: [100, 1000000],
    logTicks: [
      { v: 100, t: "0.1 s" },
      { v: 1000, t: "1 s" },
      { v: 10000, t: "10 s" },
      { v: 100000, t: "100 s" },
      { v: 1000000, t: "1000 s" },
    ],
    memMax: 4500,
    memTicks: [0, 1500, 3000, 4500],
  },

  /* Appendix table failure_types.tex, Anomaly-ShapeNet. */
  defectTypes: {
    domain: [40, 100],
    ticks: [40, 60, 80, 100],
    rows: [
      { label: "bulge", synth: true, n: 280, o: 93.1, p: 93.5 },
      { label: "concavity", synth: true, n: 280, o: 89.9, p: 93.6 },
      { label: "scratch", synth: true, n: 45, o: 67.4, p: 88.1 },
      { label: "bending", synth: false, n: 8, o: 98.1, p: 97.0 },
      { label: "crack", synth: false, n: 25, o: 69.0, p: 68.9 },
      { label: "broken", synth: false, n: 36, o: 52.2, p: 65.8 },
      { label: "hole", synth: false, n: 38, o: 64.0, p: 62.8 },
    ],
  },
};
