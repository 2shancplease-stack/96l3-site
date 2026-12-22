/* 96L3 — interactive color preview. The base image is never modified. */
window.saturationPanel = function saturationPanel(art, t) {
  // Both license periods and both locales share one preview, kept until the page is reloaded.
  let split = 50;
  const defaultAmount = 220;
  const leftAmount = 95;
  let amount = defaultAmount;
  const image = "assets/rust-dome.webp";
  function markup(product) {
    return `<section class="stage sat-panel" aria-label="${t("Пример насыщенности на мониторе", "Monitor saturation preview")}">
      <div class="sat-heading">
        ${art(product)}
        <strong>${t("Насыщенность на мониторе", "Monitor saturation")}</strong>
        <button type="button" class="sat-expand" aria-haspopup="dialog" aria-label="${t("Развернуть сравнение","Expand comparison")}">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
        </button>
      </div>
      <div class="sat-slot">
        <div class="sat-demo" style="--left-amount:${leftAmount}%;--split:${split}%;--amount:${amount}%">
          <div class="sat-frame">
            <img class="sat-original" src="${image}" width="2048" height="1121" draggable="false" alt="${t("Купол в снежном биоме Rust", "The Dome in the snowy biome in Rust")}">
            <img class="sat-treated" src="${image}" width="2048" height="1121" draggable="false" alt="">
            <b class="sat-label sat-left" aria-hidden="true">${t("До","Before")} · ${leftAmount}%</b>
            <b class="sat-label sat-right" aria-hidden="true">${t("После","After")} · ${amount}%</b>
            <div class="sat-divider" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m14 13-5 5 5 5m8-10 5 5-5 5"/></svg></div>
            <input class="sat-split" type="range" min="0" max="100" step="1" value="${split}" aria-label="${t("Доля левой части кадра", "Left share of the preview")}">
          </div>
          <div class="sat-options">
            <label for="sat-power">${t("Насыщенность","Saturation")}</label>
            <output for="sat-power">${amount}%</output>
            <button type="button" class="sat-reset" aria-label="${t("Сбросить сравнение", "Reset comparison")}" title="${t("Сбросить", "Reset")}">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/></svg>
            </button>
            <input id="sat-power" type="range" min="100" max="280" step="5" value="${amount}">
            <small>${t("Пример эффекта. Цвета зависят от монитора.","Preview only. Colors vary by display.")}</small>
          </div>
        </div>
      </div>
      <dialog class="sat-dialog" aria-label="${t("Сравнение насыщенности на мониторе","Monitor saturation comparison")}">
        <button type="button" class="sat-dismiss" aria-label="${t("Закрыть","Close")}" autofocus>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </dialog>
    </section>`;
  }
  function bind(panel) {
    const get = (s) => panel.querySelector(s);
    const demo = get(".sat-demo");
    const slot = get(".sat-slot");
    const position = get(".sat-split");
    const power = get("#sat-power");
    const output = get("output");
    const dialog = get("dialog");
    function paint() {
      split = position.valueAsNumber;
      amount = power.valueAsNumber;
      demo.style.setProperty("--split", split + "%");
      demo.style.setProperty("--amount", amount + "%");
      demo.style.setProperty("--fill", ((amount - Number(power.min)) / (power.max - power.min) * 100) + "%");
      position.setAttribute("aria-valuetext", split + "% " + t("слева","on the left"));
      power.setAttribute("aria-valuetext", amount + "%");
      output.value = amount + "%";
      get(".sat-right").textContent = t("После","After") + " · " + amount + "%";
      const margin = Math.min(48, 12500 / demo.clientWidth);
      get(".sat-left").hidden = split < margin;
      get(".sat-right").hidden = split > 100 - margin;
    }
    demo.addEventListener("input", paint);
    get(".sat-reset").addEventListener("click", () => {
      position.value = 50;
      power.value = defaultAmount;
      paint();
    });
    get(".sat-expand").addEventListener("click", () => {
      slot.style.minHeight = slot.offsetHeight + "px";
      dialog.append(demo);
      dialog.showModal();
    });
    get(".sat-dismiss").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      slot.append(demo);
      slot.style.minHeight = "";
    });
    paint();
  }
  return { markup, bind };
};
