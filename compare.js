(() => {
  "use strict";
  const tiers = ["standard", "plus", "ultra"];
  // Minimum tier, label and line icon. Each higher pack includes the previous tier.
  const features = [
    [0, "Windows и программы", "Windows and apps", "M3 4h18v13H3z M12 17v3 M8 20h8"],
    [
      0,
      "Параметры запуска игр",
      "Game launch settings",
      "M7 6h10c3 0 4 5 5 11 0 3-3 3-5 0l-2-2H9l-2 2c-2 3-5 3-5 0C3 11 4 6 7 6ZM6 10.5h4M8 8.5v4M15 11h.2M18 9h.2",
    ],
    [
      0,
      "Насыщенность цветов",
      "Color saturation",
      "M12 3C10 6 5 11 5 14a7 7 0 0 0 14 0c0-3-5-8-7-11ZM9 14a3 3 0 0 0 3 3",
    ],
    [
      1,
      "Настройка BIOS",
      "BIOS setup",
      "M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM18 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    ],
    [
      1,
      "Процессор и видеокарта",
      "CPU and GPU tuning",
      "M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
    ],
    [1, "Стабильность и температуры", "Stability and temperature checks", "M2 12h5l3-8 4 16 3-8h5"],
    [2, "Распределение ядер", "CPU core allocation", "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"],
    [2, "Замеры FPS и 1% low", "FPS and 1% low tests", "M4 4v16h16M9 16v-4M14 16V9M19 16V5"],
  ];
  const dialog = document.createElement("dialog");
  dialog.id = "packCompare";
  dialog.setAttribute("aria-labelledby", "packCompareTitle");
  document.body.append(dialog);

  function icon(path) {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  }

  function updatePrices() {
    const badge = dialog.querySelector(".compare-coupon");
    if (!badge) return;
    badge.hidden = !SHOP.offer(tiers[0]).code;
    for (const cell of dialog.querySelectorAll("[data-compare-price]")) {
      const o = SHOP.offer(cell.dataset.comparePrice);
      cell.querySelector("b").textContent = o.current;
      const prev = cell.querySelector("del");
      prev.hidden = !o.code;
      prev.textContent = o.code ? o.regular : "";
    }
  }

  function render(currentId) {
    const isEn = document.documentElement.lang === "en";
    const text = (ru, en) => (isEn ? en : ru);
    const packs = tiers.map((id) => SHOP.products[id]);
    const columns = (content, tag = "td") =>
      packs
        .map((g, index) => {
          const attr = tag === "th" ? ' scope="col"' : "";
          const active = currentId === g.id ? ' class="pc-selected"' : "";
          return `<${tag}${attr}${active} style="--ink:${g.color}">${content(g, index)}</${tag}>`;
        })
        .join("");

    function heading(g) {
      return `<a href="#/pack/${g.id}"${g.id === currentId ? ' aria-current="page"' : ""}>
          <span class="pc-mark" style="--ink:${g.color}">${packArt(g)}</span>
          <strong>${g.name}</strong><span data-compare-price="${g.id}"><del hidden></del><b></b></span>
        </a>`;
    }
    const rows = features
      .map(([min, ru, en, path]) => {
        const cells = columns((_, i) => {
          const on = i >= min;
          const label = on ? text("Включено", "Included") : text("Не входит", "Not included");
          return `<span class="pc-${on ? "yes" : "no"}" role="img" aria-label="${label}">${icon(on ? "M5 12l4.5 4.5L19 7" : "M6 12h12")}</span>`;
        });
        return `<tr><th scope="row"><span>${icon(path)}${text(ru, en)}</span></th>${cells}</tr>`;
      })
      .join("");
    const ctas = columns(
      (g) => `<a href="#/pack/${g.id}" aria-label="${text("Подробнее о паке", "View pack")} ${g.name}">
      ${text("Открыть", "Details")}${icon("M6 18 18 6M6 6h12v12")}</a>`,
    );

    dialog.innerHTML = `<div class="pc-view">
        <div class="pc-head">
          <div class="pc-brand">96L3 &nbsp; / &nbsp; ${text("ОПТИМИЗАЦИЯ", "PC TUNING")}</div>
          <h2 id="packCompareTitle">${text("СРАВНЕНИЕ <em>ПАКОВ</em>", "COMPARE <em>PACKS</em>")}</h2>
          <button type="button" class="pc-close" autofocus aria-label="${text("Закрыть", "Close")}">${icon("M6 6l12 12M6 18 18 6")}</button>
        </div>
        <div class="pc-scroll">
          <table aria-labelledby="packCompareTitle">
            <colgroup><col class="pc-services"><col span="3"></colgroup>
            <thead><tr><th scope="col">${text("Что входит", "What's included")}<small class="compare-coupon offer-tag" hidden>WINTER −20%</small></th>${columns(heading, "th")}</tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td></td>${ctas}</tr></tfoot>
          </table>
        </div>
      </div>`;
  }

  let returnTo, backdrop;
  function open(trigger, currentId) {
    if (dialog.open) return;
    returnTo = trigger;
    render(currentId);
    updatePrices();
    dialog.showModal();
  }
  dialog.addEventListener("pointerdown", (e) => {
    backdrop = e.target === dialog;
  });
  dialog.addEventListener("click", (e) => {
    if (e.target.closest(".pc-close, a") || (backdrop && e.target === dialog)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    if (returnTo?.isConnected && returnTo.getClientRects().length) {
      returnTo.focus({ preventScroll: true });
    }
    returnTo = null;
    dialog.replaceChildren();
  });
  window.addEventListener("hashchange", () => {
    if (dialog.open) dialog.close();
  });
  window.packCompare = { open, updatePrices };
})();
