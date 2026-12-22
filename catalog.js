/* Static catalogue. Monetary values are integer US cents. */
((root) => {
  const goods = [
    [
      "standard",
      "STANDARD",
      "PC / 01",
      999,
      6470833,
      "#5fa9ff",
      "Стабильная работа Windows и игр на ПК или ноутбуке.",
      "Smoother gaming and a stable Windows setup.",
      "Настройка Windows и системы|Оптимизация ПО|Удаление вредоносного ПО|Параметры запуска игры|Режим максимальной производительности|Насыщенность без сторонних программ",
      "Windows and system setup|Software tuning|Malware removal|Game launch options|Performance mode|Color saturation without extra software",
    ],
    [
      "plus",
      "OPTI PLUS",
      "PC / 02",
      1499,
      6465114,
      "#ac8dff",
      "Расширенная настройка системы с проверкой под нагрузкой.",
      "Advanced system tuning with a stability test.",
      "Всё из STANDARD|Настройка BIOS|Настройка процессора и видеокарты|Проверка стабильности и температур",
      "Everything in STANDARD|BIOS setup|CPU and GPU tuning|Stability and temperature checks",
    ],
    [
      "ultra",
      "ULTRA PACK",
      "PC / 03",
      2499,
      6480696,
      "#ff5775",
      "Точная настройка ядер процессора под твою игру.",
      "Per-core CPU tuning for the game you play.",
      "Всё из OPTI PLUS|Распределение ядер между игрой и фоновыми задачами|Сравнение среднего FPS, 1% low и времени кадра|Проверка стабильности и температур под нагрузкой",
      "Everything in OPTI PLUS|CPU core allocation for games and background apps|Average FPS, 1% low and frame time measurements|Stability and temperature testing under load",
    ],
    [
      "graphics",
      "SATURATION PANEL",
      "GRAPHICS",
      399,
      6466589,
      "#38e1b3",
      "Насыщенные цвета и чёрная прицельная марка.",
      "Vivid colors and a black reticle.",
      "Настройка насыщенности|Чёрная марка для голографического прицела|Выбор срока доступа",
      "Color saturation|Black holographic reticle|Choice of access period",
    ],
    [
      "sens",
      "SENS PACK",
      "RUST",
      599,
      6470835,
      "#ffb347",
      "Индивидуальный подбор чувствительности мыши для Rust.",
      "Mouse sensitivity tuning tailored to your playstyle in Rust.",
      "Подбор чувствительности|Контроль отдачи в Rust|Трекинг в игре|Разбор твоих ошибок|Настройка голосового канала",
      "Custom sensitivity|In-game spray control|Tracking in Rust|Mistake review|Voice channel setup",
      799,
    ],
    [
      "bass",
      "BASS BOOST",
      "RUST + CS2",
      599,
      6470837,
      "#4bdfff",
      "Четыре звуковых профиля для Rust и CS2.",
      "Four audio presets for Rust and CS2.",
      "Новые звуки игры|Четыре конфигурации|Звуки попаданий|Установка и настройка",
      "New game audio|Four configurations|Hit sounds|Installation and setup",
      799,
    ],
    [
      "metro",
      "METRO PACK",
      "RUST",
      999,
      6470838,
      "#afe569",
      "Маршруты и быстрый старт в метро Rust.",
      "Routes and early game tips for the Rust metro.",
      "Настройка яркости|Маршруты на старте|Игровые приёмы|Подсадки|Тайники для лута",
      "Brightness settings|Starting routes|Gameplay tips|Boost spots|Loot stashes",
      1599,
    ],
  ].map(([id, name, tag, price, link, color, ru, en, details, info, old]) => ({
    id,
    name,
    tag,
    price,
    link,
    color,
    ru,
    en,
    details,
    info,
    old,
  }));
  const products = Object.fromEntries(goods.map((item) => [item.id, item]));
  products.lifetime = {
    ...products.graphics,
    id: "lifetime",
    price: 1499,
    link: 6466591,
  };
  // Use the same price and offer as the original direct-purchase button.
  const plans = [];
  for (const button of root.document?.querySelectorAll("[data-plan]") || []) {
    const {plan: id, name, nameEn, url} = button.dataset;
    const price = Math.round(Number(button.querySelector("[data-usd]").dataset.usd) * 100);
    const link = Number(new URL(url).searchParams.get("id_d"));
    products[id] = { id, name, nameEn, price, link, featured: true, color: "#bc80ff" };
    plans.push(id);
  }
  const title = (id, english = false) =>
    products[id].featured ? (english ? products[id].nameEn : products[id].name) :
    products[id].name +
    ({
      graphics: english ? " · 3 days" : " · 3 дня",
      lifetime: english ? " · Lifetime" : " · Навсегда",
    }[id] || "");
  const valid = (ids) =>
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= goods.length + (plans.length ? 1 : 0) &&
    plans.filter(id => ids.includes(id)).length <= 1 &&
    ids.every((id) => typeof id === "string" && Object.hasOwn(products, id)) &&
    new Set(ids).size === ids.length &&
    !(ids.includes("graphics") && ids.includes("lifetime"));
  function price(ids, code = "") {
    if (!valid(ids) || !["", "WINTER"].includes(code))
      throw Error("Invalid cart");
    const subtotal = ids.reduce((t, k) => t + products[k].price, 0);
    const discount =
      code === "WINTER"
        ? ids.reduce((sum, k) => sum + Math.round(products[k].price / 5), 0)
        : 0;
    return { subtotal, discount, total: subtotal - discount };
  }
  const data = { goods, products, title, valid, price };
  root.SHOP=data;
})(globalThis);
