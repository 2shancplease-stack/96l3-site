/* Quick access uses the same cart state as the top navigation. */
(() => {
  "use strict";
  const get = (id) => document.getElementById(id);
  const dock = get("dock11"),
    help = get("mHelpPane"),
    cart = get("cartPanel");
  const services = get("services"),
    page = get("packPage");
  const cartKey = get("mCart"),
    qty = get("mQty"),
    count = get("bagCount");
  const items = Array.from(dock.querySelectorAll(".mitem"));
  const mobile = matchMedia("(max-width:760px)");
  const en = () => document.documentElement.lang === "en";
  const labels = Array.from(
    document.querySelectorAll("#dock11 [data-eng], #mHelpPane [data-eng]"),
    (el) => ({ el, ru: el.textContent, en: el.dataset.eng }),
  );

  function syncCount() {
    const n = count.textContent.trim();
    qty.hidden = n === "0";
    if (qty.textContent !== n) qty.textContent = n;
    cartKey.classList.toggle("filled", n !== "0");
    cartKey.setAttribute(
      "aria-label",
      (en() ? "Cart, items " : "Товаров в корзине ") + n,
    );
  }
  function language() {
    const key = en() ? "en" : "ru";
    for (const label of labels) label.el.textContent = label[key];
    dock.setAttribute("aria-label", en() ? "Quick access" : "Быстрый доступ");
    get("mHide").setAttribute("aria-label", en() ? "Close" : "Закрыть");
    syncCount();
  }

  let selected = -1,
    queued = false;
  function highlight() {
    queued = false;
    if (!mobile.matches) return;
    const rect = services.getBoundingClientRect();
    const cutoff = Math.min(236, Math.round(innerHeight * 0.3));
    const onCatalog =
      !page.hidden || (rect.top <= cutoff && rect.bottom > cutoff);
    const active = help.open ? 3 : cart.open ? 2 : onCatalog ? 1 : 0;
    if (active === selected) return;
    selected = active;
    dock.style.setProperty("--ix", active);
    items.forEach((item, index) => {
      if (index === active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }
  function schedule() {
    if (!queued && mobile.matches) {
      queued = true;
      requestAnimationFrame(highlight);
    }
  }

  cartKey.addEventListener("click", () => get("bag").click());
  get("mHelp").addEventListener("click", () => {
    if (mobile.matches && !help.open && !cart.open) help.showModal();
  });
  get("mHide").addEventListener("click", () => help.close());
  help.addEventListener("click", (e) => {
    if (e.target === help) help.close();
  });

  // Product back links restore their original tile in store.js. The mobile
  // shortcuts deliberately go to the start of the corresponding section.
  dock.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (
      !link ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      e.button !== 0 ||
      !mobile.matches
    )
      return;
    e.preventDefault();
    const home = link.id === "mHome";
    const destination = link.hash;
    function scroll(behavior) {
      if (!page.hidden || !mobile.matches) return;
      if (home) window.scrollTo({ top: 0, behavior });
      else services.scrollIntoView({ block: "start", behavior });
    }
    if (page.hidden) {
      scroll("auto");
    } else {
      window.addEventListener(
        "hashchange",
        () =>
          requestAnimationFrame(() => {
            if (location.hash === destination) {
              scroll("instant");
              link.focus({ preventScroll: true });
            }
          }),
        { once: true },
      );
      location.hash = destination;
    }
  });
  mobile.addEventListener("change", () => {
    if (!mobile.matches && help.open) help.close();
    if (mobile.matches && get("supportPopover")?.classList.contains("open"))
      get("supportClose")?.click();
    schedule();
  });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("hashchange", schedule);
  new ResizeObserver(schedule).observe(document.body);
  new MutationObserver(language).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  new MutationObserver(syncCount).observe(count, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  const dialogs = new MutationObserver(schedule);
  for (const panel of [cart, help])
    dialogs.observe(panel, { attributes: true, attributeFilter: ["open"] });
  language();
  highlight();
})();
