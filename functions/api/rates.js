// Cloudflare Pages Function. Request the effective day explicitly: both banks
// can publish tomorrow's rate while today's rate is still in force.
const dayAt = (timeZone) => new Date().toLocaleDateString("sv-SE", { timeZone });

async function quote(code, day) {
  const [year, month, date] = day.split("-");
  const url = code === "UAH"
    ? `https://bank.gov.ua/NBU_Exchange/exchange_site?start=${year}${month}${date}&end=${year}${month}${date}&valcode=usd&sort=exchangedate&order=desc&json`
    : `https://www.cbr.ru/scripts/XML_daily.asp?date_req=${date}/${month}/${year}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const reply = await fetch(url, { signal: controller.signal });
    if (!reply.ok) return;
    let published, rate;
    if (code === "UAH") {
      const rows = await reply.json();
      const usd = rows.find((row) => row.cc === "USD" && Number(row.units) === 1);
      published = usd?.exchangedate;
      rate = usd?.rate_per_unit ?? usd?.rate;
    } else {
      // Only ASCII tags, currency codes and numbers are read from the XML.
      const xml = await reply.text();
      published = xml.match(/<ValCurs\b[^>]*\bDate="([\d.]+)"/)?.[1];
      const usd = xml.match(/<Valute\b[^>]*>[\s\S]*?<\/Valute>/g)
        ?.find((row) => /<CharCode>USD<\/CharCode>/.test(row));
      if (!usd?.includes("<Nominal>1</Nominal>")) return;
      const value = usd.match(/<Value>(\d+(?:[,.]\d+)?)<\/Value>/)?.[1];
      rate = Number(value?.replace(",", "."));
    }
    if (!Number.isFinite(rate) || rate < 1 || rate > 1000) return;
    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(published)) return;
    const effective = published.split(".").reverse().join("-");
    const age = Date.parse(day) - Date.parse(effective);
    // The last working day's rate remains in force over weekends and holidays.
    if (!(age >= 0 && age <= 14 * 86400000)) return;
    if (new Date(effective).toISOString().slice(0, 10) !== effective) return;
    return { rate, date: effective };
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet(context) {
  const ua = dayAt("Europe/Kyiv"), ru = dayAt("Europe/Moscow");
  const key = new Request(new URL(`/api/rates?days=${ua}_${ru}`, context.request.url));
  const cache = caches.default;
  const hit = await cache.match(key).catch(() => null);
  if (hit) return hit;

  const [UAH, RUB] = await Promise.all([
    quote("UAH", ua).catch(() => undefined),
    quote("RUB", ru).catch(() => undefined),
  ]);
  if (!UAH && !RUB) return Response.json({}, { status: 503, headers: { "Cache-Control": "no-store" } });
  const ttl = UAH && RUB ? 3600 : 300;
  const result = Response.json({ UAH, RUB }, {
    headers: { "Cache-Control": `public, max-age=${ttl}` },
  });
  context.waitUntil(cache.put(key, result.clone()).catch(() => {}));
  return result;
}
