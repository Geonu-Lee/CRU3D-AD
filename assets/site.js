/* Fills the byline, link buttons and BibTeX from window.SITE (assets/data.js). */
(function () {
  const S = window.SITE;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  document.getElementById("venue").textContent = S.venue;

  const byline = document.getElementById("byline");
  if (S.authors.length) {
    const row = el("div", "authors");
    S.authors.forEach((a) => {
      const item = a.url ? el("a", null, a.name) : el("span", null, a.name);
      if (a.url) item.href = a.url;
      if (a.affil) item.appendChild(el("sup", null, String(a.affil)));
      row.appendChild(item);
    });
    byline.appendChild(row);
    if (S.affiliations.length) byline.appendChild(el("div", "affils", S.affiliations.join("  ·  ")));
    if (S.authorNote) byline.appendChild(el("div", "affils", S.authorNote));
  } else {
    byline.appendChild(el("span", "pending", "Authors and affiliations: to be added"));
  }

  const links = document.getElementById("links");
  [
    ["paper", "Paper"],
    ["code", "Code"],
  ].forEach(([key, label]) => {
    const url = S.links[key];
    if (url) {
      const a = el("a", null, label);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      links.appendChild(a);
    } else {
      const s = el("span", null, label);
      s.appendChild(el("small", null, "coming soon"));
      links.appendChild(s);
    }
  });

  const bib = document.getElementById("bibtex");
  bib.textContent = S.bibtex;
  const btn = document.getElementById("copy-bib");
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(S.bibtex);
      btn.textContent = "Copied";
    } catch (e) {
      const r = document.createRange();
      r.selectNodeContents(bib);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
      btn.textContent = "Selected, press Ctrl+C";
    }
    setTimeout(() => (btn.textContent = "Copy BibTeX"), 2200);
  });
})();

/* Marks the top-menu link of the part of the page being read. A part counts as current once
   its top passes a line 35% down the viewport. The abstract belongs to Idea, and at the very
   bottom of the page the last link is current even if Cite is too short to reach the line. */
(function () {
  const links = [...document.querySelectorAll('.nav nav a[href^="#"]')];
  const parts = [];
  links.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const el = document.getElementById(id);
    if (el) parts.push({ el, a });
    if (id === "idea") {
      const abstract = document.getElementById("abstract");
      if (abstract) parts.push({ el: abstract, a });
    }
  });
  parts.sort((x, y) => x.el.offsetTop - y.el.offsetTop);

  let current = null;
  const update = () => {
    const line = window.innerHeight * 0.35;
    let next = null;
    for (const p of parts) if (p.el.getBoundingClientRect().top <= line) next = p.a;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom && parts.length) next = links[links.length - 1];
    if (next === current) return;
    if (current) { current.classList.remove("active"); current.removeAttribute("aria-current"); }
    if (next) { next.classList.add("active"); next.setAttribute("aria-current", "location"); }
    current = next;
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", update);
  update();
})();
