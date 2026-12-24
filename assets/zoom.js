/* Enlarged view for figures and charts.
   A figure opens fitted to the screen; clicking it switches to full resolution, which scrolls.
   A chart is moved into the dialog while it is open, so its controls keep working, and is put
   back in place when the dialog closes. */
(function () {
  const dlg = document.createElement("dialog");
  dlg.className = "zoom";
  dlg.setAttribute("aria-label", "Enlarged view");
  dlg.innerHTML =
    '<div class="zoom-bar"><span class="zoom-title"></span>' +
    '<button type="button" class="zoom-close">Close</button></div><div class="zoom-body"></div>';
  document.body.appendChild(dlg);
  const body = dlg.querySelector(".zoom-body");
  const title = dlg.querySelector(".zoom-title");
  let restore = null;

  function open(label) {
    title.textContent = label || "";
    document.documentElement.classList.add("zoom-open");
    dlg.showModal();
    body.scrollTop = 0;
    body.scrollLeft = 0;
  }
  dlg.addEventListener("close", () => {
    if (restore) { restore(); restore = null; }
    body.replaceChildren();
    body.classList.remove("full");
    dlg.classList.remove("is-chart");
    document.documentElement.classList.remove("zoom-open");
  });
  dlg.querySelector(".zoom-close").addEventListener("click", () => dlg.close());
  /* a click on the dark area around the content closes the dialog */
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target === body) dlg.close(); });

  /* ---------- figures ---------- */
  function openImage(src, alt) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt || "";
    img.title = "Click to switch between fit to screen and full size";
    img.addEventListener("click", (e) => {
      e.stopPropagation();
      body.classList.toggle("full");
    });
    body.appendChild(img);
    open(alt ? alt.split(". ")[0] : "Figure");
  }
  document.querySelectorAll("figure.plate img").forEach((img) => {
    if (img.closest("#hero-canvas")) return;
    const link = img.closest("a");
    const src = link ? link.getAttribute("href") : img.getAttribute("src");
    const target = link || img;
    target.classList.add("zoomable");
    if (!link) { img.tabIndex = 0; img.setAttribute("role", "button"); }
    target.setAttribute("aria-label", "Enlarge figure");
    const go = (e) => { e.preventDefault(); openImage(src, img.alt); };
    target.addEventListener("click", go);
    if (!link) target.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(e); });
  });

  /* ---------- charts ---------- */
  document.querySelectorAll(".chart").forEach((chart) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "expand";
    btn.textContent = "Expand";
    const h = chart.querySelector(".chart-title");
    const label = h ? h.firstChild.textContent.trim() : "Chart";
    btn.setAttribute("aria-label", "Expand chart: " + label);
    chart.appendChild(btn);
    btn.addEventListener("click", () => {
      const spot = document.createComment("chart");
      chart.replaceWith(spot);
      body.appendChild(chart);
      dlg.classList.add("is-chart");
      restore = () => spot.replaceWith(chart);
      open("");  /* the chart shows its own title */
    });
  });
})();
