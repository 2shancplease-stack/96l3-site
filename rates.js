// Only display prices change. Product prices and payments stay in their original currency.
(() => {
  const key = "96l3.fx.v1";
  const zones = { UAH: "Europe/Kyiv", RUB: "Europe/Moscow" };
  const rates = {};
  const fallback = { UAH: currencyRates.UAH.rate, RUB: currencyRates.RUB.rate };
  const cart = document.getElementById("cartPanel");
  const modal = document.getElementById("buyModal");
  let nextCheck = 0;

  function valid(code, entry) {
    if (!Number.isFinite(entry?.rate) || entry.rate < 1 || entry.rate > 1000) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) return false;
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: zones[code] });
    const age = Date.parse(today) - Date.parse(entry.date);
    return age >= 0 && age <= 14 * 86400000 &&
      new Date(entry.date).toISOString().slice(0, 10) === entry.date;
  }

  function apply() {
    // Do not change the total or replace a coupon input while the drawer is open.
    if (cart?.open || modal?.classList.contains("open")) return;
    const before = currencyRates[activeCurrency].rate;
    for (const code of Object.keys(zones)) {
      currencyRates[code].rate = valid(code, rates[code]) ? rates[code].rate : fallback[code];
    }
    if (currencyRates[activeCurrency].rate !== before) {
      renderPrices();
      document.dispatchEvent(new Event("96l3:rates"));
    }
  }

  function accept(data) {
    for (const code of Object.keys(zones)) {
      const entry = data?.[code];
      if (valid(code, entry) && (!rates[code] || entry.date >= rates[code].date)) {
        rates[code] = { rate: entry.rate, date: entry.date };
      }
    }
    apply();
  }

  async function update() {
    if (document.hidden || Date.now() < nextCheck) return;
    nextCheck = Date.now() + 300000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch("/api/rates", { signal: controller.signal, credentials: "omit" });
      if (!response.ok) return;
      const data = await response.json();
      accept(data);
      saveSiteSetting(key, JSON.stringify(rates));
      if (valid("UAH", data.UAH) && valid("RUB", data.RUB)) nextCheck = Date.now() + 3600000;
    } catch { /* Offline, timeout or a static preview. Keep the last known rates. */ }
    finally { clearTimeout(timer); }
  }

  try { accept(JSON.parse(readSiteSetting(key))); } catch { /* Ignore damaged local data. */ }
  const observer = new MutationObserver(apply);
  if (cart) observer.observe(cart, { attributes: true, attributeFilter: ["open"] });
  if (modal) observer.observe(modal, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", update);
  setInterval(update, 300000);
  update();
})();
