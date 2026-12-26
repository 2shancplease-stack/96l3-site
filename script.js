const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    }),
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
const countObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll("[data-count]").forEach((n) => {
        const end = +n.dataset.count;
        n.textContent = 0;
        let start = 0;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          n.textContent = end;
          return;
        }
        const step = Math.max(1, Math.ceil(end / 40));
        const t = setInterval(() => {
          start = Math.min(end, start + step);
          n.textContent = start;
          if (start >= end) clearInterval(t);
        }, 28);
      });
      countObserver.unobserve(e.target);
    }),
  { threshold: 0.4 },
);
const stats = document.querySelector(".stats");
if (stats) countObserver.observe(stats);
const modal = document.getElementById("buyModal"),
  funpay = document.getElementById("funpayBtn"),
  title = document.getElementById("modalTitle");
const paidBtn = document.getElementById("paidBtn"),
  paidGuide = document.getElementById("paidGuide"),
  paidProduct = document.getElementById("paidProduct");
let activePurchase = null;
function renderPurchase() {
  if (!activePurchase) return;
  const en = document.documentElement.lang === "en",
    btn = activePurchase,
    name = en ? btn.dataset.nameEn || btn.dataset.name : btn.dataset.name;
  const opti =
    btn.dataset.kind === "optimization" ||
    /^(Opti Pack|Optimization Pack)/i.test(btn.dataset.name);
  const discordOrder = btn.dataset.orderMode === "discord" && !btn.dataset.url;
  modal.classList.toggle("discord-order", discordOrder);
  paidBtn.hidden = discordOrder;
  modal.classList.toggle("spoofer-checkout", btn.dataset.kind === "spoofer");
  title.textContent = name;
  paidProduct.textContent = name;
  funpay.textContent = en ? "PAY ↗︎" : "ОПЛАТИТЬ ↗︎";
  document.getElementById("checkoutIntro").textContent = discordOrder
    ? en
      ? "Open “BUY OPTI” in our Discord and select ULTRA PACK. A specialist will confirm the payment options and arrange the setup in your private order."
      : "Зайди в «BUY OPTI» в нашем Discord и выбери ULTRA PACK. Специалист подскажет, как оплатить и договориться о настройке в приватном заказе."
    : opti
      ? en
        ? "Choose a purchase method. After payment, create a Discord order in “BUY OPTI”."
        : "Выбери способ покупки. После оплаты создай заказ в Discord в разделе «BUY OPTI»."
      : en
        ? "Choose a purchase method. After payment, create an order in our Discord and attach your order number or receipt."
        : "Выбери способ покупки. После оплаты создай заказ в нашем Discord и приложи номер заказа или чек.";
  document.getElementById("paidLead").textContent = opti
    ? en
      ? "Join 96L3 Community on Discord, open “BUY OPTI”, and create an order for "
      : "Зайди в Discord 96L3 Community, открой «BUY OPTI» и создай заказ на "
    : en
      ? "Join 96L3 Community on Discord and create an order for "
      : "Зайди в Discord 96L3 Community и создай заказ на ";
  document.getElementById("paidDetails").textContent = opti
    ? en
      ? ". Attach your order number or receipt. A specialist will reply, arrange a time, and perform the setup via AnyDesk."
      : ". Приложи номер заказа или чек. Специалист ответит, согласует время и проведёт настройку через AnyDesk."
    : en
      ? ". Include your selected option and attach your order number or receipt. We will reply in your order with the next steps."
      : ". Укажи выбранный вариант и приложи номер заказа или чек. Мы ответим в твоём заказе и подскажем дальнейшие действия.";
  document.getElementById("paidOrderStep").textContent = opti
    ? en
      ? "Open BUY OPTI and create an order"
      : "Открой BUY OPTI и создай заказ"
    : en
      ? "Create an order for your product"
      : "Создай заказ на купленный товар";
}
function closeModal() {
  document.getElementById("directDeal")?.remove();
  document.getElementById("directPay")?.remove();
  funpay.hidden = false;
  paidGuide?.classList.remove("open");
  paidGuide?.setAttribute("aria-hidden", "true");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (activePurchase) activePurchase.focus();
}
document.querySelectorAll(".buy").forEach((btn) =>
  btn.addEventListener("click", () => {
    activePurchase = btn;
    renderPurchase();
    paidGuide.classList.remove("open");
    paidGuide.setAttribute("aria-hidden", "true");
    const url = btn.dataset.url;
    if (url) {
      funpay.href = url;
      funpay.style.display = "inline-flex";
    } else {
      funpay.removeAttribute("href");
      funpay.style.display = "none";
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }),
);
modal.querySelector(".modal-close").onclick = closeModal;
modal.querySelector(".modal-backdrop").onclick = closeModal;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
});

paidBtn?.addEventListener("click", () => {
  const open = !paidGuide?.classList.contains("open");
  paidGuide?.classList.toggle("open", open);
  paidGuide?.setAttribute("aria-hidden", open ? "false" : "true");
  if (open)
    setTimeout(
      () => paidGuide?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      180,
    );
});
// Soft snowflakes behind the content, with a capped animation rate.
(() => {
  const c = document.getElementById("particles");
  if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = c.getContext("2d"),
    sprite = document.createElement("canvas");
  sprite.width = sprite.height = 48;
  const s = sprite.getContext("2d");
  s.translate(24, 24);
  s.strokeStyle = "#d8edff";
  s.lineWidth = 1.4;
  s.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    s.save();
    s.rotate((i * Math.PI) / 3);
    s.beginPath();
    s.moveTo(0, 0);
    s.lineTo(0, -18);
    s.moveTo(0, -10);
    s.lineTo(-4, -14);
    s.moveTo(0, -10);
    s.lineTo(4, -14);
    s.stroke();
    s.restore();
  }
  let w = 0,
    h = 0,
    flakes = [],
    last = 0;
  function resize() {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
    flakes = Array.from(
      { length: Math.min(44, Math.max(16, Math.floor(w / 32))) },
      () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: 7 + Math.random() * 11,
        v: 9 + Math.random() * 14,
        phase: Math.random() * 6.28,
        alpha: 0.16 + Math.random() * 0.35,
      }),
    );
  }
  function draw(t) {
    requestAnimationFrame(draw);
    if (document.hidden || t - last < 33) return;
    const dt = Math.min((t - last) / 1000, 0.06);
    last = t;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += Math.sin(t / 2300 + f.phase) * 4 * dt;
      if (f.y > h + 20) {
        f.y = -20;
        f.x = Math.random() * w;
      }
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, f.x, f.y, f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
})();
// Display rates per USD on 2026-12-26 (NBU and Bank of Russia). Checkout uses the seller’s currency.
const currencyRates = {
  USD: { rate: 1, symbol: "$", decimals: 2 },
  UAH: { rate: 44.9557, symbol: "₴", decimals: 0 },
  RUB: { rate: 81.9040, symbol: "₽", decimals: 0 },
};
// Some in-app browsers block storage. Links and manual controls still work.
function readSiteSetting(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function saveSiteSetting(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Session only. */ }
}
let activeCurrency = readSiteSetting("96l3-currency") || "USD";
if (!Object.hasOwn(currencyRates, activeCurrency)) activeCurrency = "USD";
const currencyToggle = document.getElementById("currencyToggle"),
  currencyMenu = document.getElementById("currencyMenu"),
  currencySymbol = document.getElementById("currencySymbol");
function renderPrices() {
  const c = currencyRates[activeCurrency];
  document.getElementById("currencyCode").textContent = activeCurrency;
  currencyMenu?.querySelectorAll("[data-currency]").forEach((btn) => {
    const selected = btn.dataset.currency === activeCurrency;
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
  currencySymbol.textContent = c.symbol;
  document.querySelectorAll("[data-usd]").forEach((el) => {
    const v = Number(el.dataset.usd) * c.rate;
    el.textContent =
      c.symbol +
      (c.decimals
        ? v.toFixed(c.decimals)
        : Math.round(v).toLocaleString("ru-RU"));
  });
}
currencyToggle?.addEventListener("click", (e) => {
  e.stopPropagation();
  currencyMenu.classList.toggle("open");
});
document.addEventListener("click", () =>
  currencyMenu?.classList.remove("open"),
);
currencyMenu?.querySelectorAll("button").forEach((b) =>
  b.addEventListener("click", () => {
    activeCurrency = b.dataset.currency;
    saveSiteSetting("96l3-currency", activeCurrency);
    renderPrices();
  }),
);
renderPrices();
// v8 RU / EN switch. Translates interface text while preserving brand/product names.
const ruToEn = {
  УСЛУГИ: "SERVICES",
  ОТЗЫВЫ: "REVIEWS",
  DISCORD: "DISCORD",
  "КАК РАБОТАЕМ": "HOW IT WORKS",
  МЕДИА: "MEDIA",
  "НАШ DISCORD ↗︎": "OUR DISCORD ↗︎",
  ВЫЖМИ: "GET",
  "БОЛЬШЕ FPS": "MORE FPS",
  "ИЗ СВОЕГО ПК": "FROM YOUR PC",
  "Настраиваем Windows и игры под максимальную производительность. Больше FPS, стабильнее frametime и меньше лишнего.":
    "We tune Windows and games for maximum performance. More FPS, steadier frametime and less background overhead.",
  "ВЫБРАТЬ УСЛУГУ": "CHOOSE A SERVICE",
  "КАК ЭТО РАБОТАЕТ": "HOW IT WORKS",
  "довольных клиентов": "happy clients",
  "часов опыта": "hours of experience",
  "поддержка в Discord": "Discord support",
  "ВЫБЕРИ СВОЙ": "CHOOSE YOUR",
  АПГРЕЙД: "UPGRADE",
  "Выбирай услугу и способ покупки: напрямую через FunPay или пиши нам в Discord. Если нужен другой способ оплаты — напиши нам в Discord, постараемся подобрать удобный вариант.":
    "Choose a service and checkout method: directly via FunPay or message us on Discord. If you need another payment method, contact us on Discord and we’ll try to arrange a convenient option.",
  "Полная оптимизация ПК под игры.": "Full PC optimization for gaming.",
  "Настройка BIOS": "BIOS tuning",
  "Чистка и настройка Windows": "Windows cleanup & tuning",
  "Оптимизация параметров запуска": "Launch parameter optimization",
  "Установка и настройка": "Installation & setup",
  "КУПИТЬ OPTIMIZATION": "BUY OPTIMIZATION",
  "Прокачка аима и сенсы для Rust.": "Aim and sensitivity tuning for Rust.",
  "Идеальный подбор сенсы": "Ideal sensitivity setup",
  "Базы правильного спрея": "Spray fundamentals",
  "Основы трекинга целей": "Target tracking fundamentals",
  "Разбор твоих ошибок": "Review of your mistakes",
  "Настройка голосового канала": "Voice channel setup",
  "КУПИТЬ SENS": "BUY SENS",
  "Звук, который помогает лучше чувствовать игру.":
    "Audio tuned to help you read the game better.",
  "Новые звуки твоей игры": "New in-game sound profile",
  "4 разных CFG": "4 different CFGs",
  "Сочные звуки попаданий": "Punchier hit sounds",
  "КУПИТЬ BASS BOOST": "BUY BASS BOOST",
  "Быстрый старт и полезные фишки.": "Fast start and useful tricks.",
  "Настройка яркости": "Brightness setup",
  "Лучшие паттерны старта": "Best starting patterns",
  "Полезные фишки": "Useful tricks",
  "Имбовые подсадки": "Strong boost spots",
  "Нычки для лута": "Loot spots",
  "КУПИТЬ METRO": "BUY METRO",
  "НЕ ШАБЛОН.": "NOT A PRESET.",
  "ПОД ТВОЙ ПК.": "BUILT FOR YOUR PC.",
  ДИАГНОСТИКА: "DIAGNOSTICS",
  "Смотрим железо, Windows и конкретные проблемы перед настройкой.":
    "We inspect your hardware, Windows and specific issues before tuning.",
  ОПТИМИЗАЦИЯ: "OPTIMIZATION",
  "Убираем лишнее и настраиваем параметры под твою систему и задачи.":
    "We remove unnecessary overhead and tune settings for your system and use case.",
  ПОДДЕРЖКА: "SUPPORT",
  "После покупки можно обратиться за помощью и уточнениями в Discord.":
    "After purchase, you can get help and follow-up support in Discord.",
  НАШИ: "OUR",
  "Контент команды 96L3: Telegram, TikTok и YouTube.":
    "96L3 team content: Telegram, TikTok and YouTube.",
  "Контент про Rust, игровые моменты и 96L3.":
    "Rust content, gaming moments and 96L3.",
  "Видео, клипы и контент от команды 96L3.":
    "Videos, clips and content from the 96L3 team.",
  "ДО /": "BEFORE /",
  ПОСЛЕ: "AFTER",
  "Двигай ползунок: слева — приглушённая картинка до настройки, справа — более насыщенный вариант после. FPS-счётчик сделан как наглядная демонстрация.":
    "Move the slider: the left side is muted before tuning, the right side is more vivid after. The FPS counter is a visual demo.",
  "ДО ОПТИ": "BEFORE",
  "ПОСЛЕ ОПТИ": "AFTER",
  "ЗАЛЕТАЙ В": "JOIN",
  "НАШ DISCORD": "OUR DISCORD",
  "Оплата через Discord, помощь с выбором услуги, поддержка после покупки и наше комьюнити — всё в одном месте.":
    "Discord payments, help choosing a service, after-purchase support and our community — all in one place.",
  ПРИСОЕДИНИТЬСЯ: "JOIN NOW",
  "СКОПИРОВАТЬ ССЫЛКУ": "COPY LINK",
  "ГОТОВ?": "READY?",
  "ТВОЙ ПК МОЖЕТ": "YOUR PC CAN DO",
  "БОЛЬШЕ.": "MORE.",
  "ПОСМОТРЕТЬ УСЛУГИ →": "VIEW SERVICES →",
  "ВЫБЕРИ СПОСОБ ПОКУПКИ": "CHOOSE A PAYMENT METHOD",
  "Можно купить услугу через FunPay или написать нам напрямую в Discord. Если нужен другой способ оплаты — напиши нам в Discord.":
    "Buy via FunPay or message us directly on Discord. If you need another payment method, contact us on Discord.",
  "КУПИТЬ НА FUNPAY ↗︎": "BUY ON FUNPAY ↗︎",
  "ОПЛАТА ЧЕРЕЗ DISCORD ↗︎": "PAY VIA DISCORD ↗︎",
  "Ссылка скопирована": "Link copied",
  "ПОЧЕМУ НАМ": "WHY YOU CAN",
  "МОЖНО ДОВЕРЯТЬ?": "TRUST US?",
  "Не обещаем одинаковый результат на каждом ПК — сначала смотрим систему и задачу. Оптимизация делается индивидуально, а после покупки мы остаёмся на связи в Discord.":
    "We do not promise the same result on every PC — first we inspect the system and the task. Every optimization is tailored individually, and we stay available on Discord after purchase.",
  ИНДИВИДУАЛЬНО: "PERSONALIZED",
  "Смотрим железо, Windows и конкретные проблемы перед настройкой — без одного шаблона для всех.":
    "We inspect your hardware, Windows and specific issues before tuning — no one-size-fits-all preset.",
  "РЕАЛЬНЫЕ ОТЗЫВЫ": "REAL REVIEWS",
  "Ниже — отзывы покупателей из нашего Discord с никами и названиями приобретённых паков.":
    "Below are customer reviews from our Discord, including usernames and purchased packages.",
  "После покупки можно вернуться с вопросом или попросить помощь с настройкой.":
    "After purchase, you can come back with questions or ask for setup help.",
  "ЧТО ГОВОРЯТ": "WHAT OUR",
  КЛИЕНТЫ: "CLIENTS SAY",
  "Отзывы перенесены из 96L3 Discord. Результаты по FPS индивидуальны и зависят от железа, игры и исходного состояния системы.":
    "These reviews are taken from the 96L3 Discord. FPS results vary depending on hardware, the game and the initial state of the system.",
  "«Помогли с оптимизацией и решили проблему с самим компьютером, после оптимизации +200 фпс, приятные на общение типы»":
    "“They helped with optimization and fixed an issue with the PC itself. After optimization I got +200 FPS, and they were great to talk to.”",
  "«имба все от 130 до 210»": "“Awesome — went from 130 to 210.”",
  "«+30-40 кадров, все четко понятно спасибо»":
    "“+30–40 frames, everything was clear and straightforward, thanks.”",
  "«очень хорошо подобрали сенсу»":
    "“They dialed in my sensitivity really well.”",
  "ПРОВЕРИТЬ ОТЗЫВ ↗︎": "VERIFY REVIEW ↗︎",
  "БОЛЬШЕ ОТЗЫВОВ": "MORE REVIEWS",
  "* 50 → 130 FPS — демонстрационный пример оформления. Реальный прирост зависит от железа, игры, настроек и состояния системы.":
    "* 50 → 130 FPS is a visual demonstration. Actual gains depend on hardware, the game, settings and system condition.",
};
Object.assign(ruToEn, {
  ЧАСТЫЕ: "FREQUENTLY ASKED",
  ВОПРОСЫ: "QUESTIONS",
  "Коротко о процессе, оплате и результате.":
    "Quick answers about the process, payment and results.",
  "Сколько занимает оптимизация?": "How long does optimization take?",
  "Время зависит от состояния системы и выбранной услуги. После покупки мы согласуем удобное время и порядок работы в Discord.":
    "Timing depends on your system condition and selected service. After purchase, we arrange a convenient time and workflow in Discord.",
  "Нужно переустанавливать Windows?": "Do I need to reinstall Windows?",
  "Не обязательно. Сначала оцениваем систему и только потом рекомендуем необходимые действия.":
    "Not necessarily. We assess the system first and only then recommend any required steps.",
  "Можно оплатить не через FunPay?": "Can I pay without FunPay?",
  "Да. Напиши нам в Discord — обсудим доступные способы оплаты и подберём удобный вариант.":
    "Yes. Message us on Discord to discuss available payment methods and choose a convenient option.",
  "Что делать после покупки?": "What do I do after purchase?",
  "Перейди к инструкции ниже: зайди в Discord, напиши о покупке и подготовь номер заказа или подтверждение оплаты.":
    "Follow the guide below: join Discord, message us about your purchase and have your order number or payment confirmation ready.",
  УЖЕ: "ALREADY",
  "КУПИЛ?": "PURCHASED?",
  "Три шага — и начинаем работу.": "Three steps and we can get started.",
  "ЗАЙДИ В DISCORD": "JOIN DISCORD",
  "Присоединись к 96L3 Community по кнопке ниже.":
    "Join the 96L3 Community using the button below.",
  "НАПИШИ НАМ": "MESSAGE US",
  "Укажи, какой пак купил, и приложи номер заказа FunPay или подтверждение оплаты.":
    "Tell us which pack you purchased and attach your FunPay order number or payment confirmation.",
  "СОГЛАСУЙ ВРЕМЯ": "SCHEDULE A TIME",
  "Мы уточним детали по ПК и договоримся, когда удобно провести настройку.":
    "We will confirm your PC details and arrange a convenient time for the setup.",
  "ОТКРЫТЬ DISCORD ↗︎": "OPEN DISCORD ↗︎",
});
Object.assign(ruToEn, {
  "Гарантируете конкретный прирост FPS?":
    "Do you guarantee a specific FPS increase?",
  "Нет. Реальный прирост зависит от железа, игры, настроек и исходного состояния системы.":
    "No. Actual gains depend on your hardware, game, settings and the starting condition of the system.",
  "Уже купил? Что делать дальше?": "Already purchased? What do I do next?",
  "01 — ЗАЙДИ В DISCORD.": "01 — JOIN DISCORD.",
  "Присоединись к 96L3 Community.": "Join the 96L3 Community.",
  "02 — НАПИШИ НАМ.": "02 — MESSAGE US.",
  "Укажи купленный пак и приложи номер заказа FunPay или подтверждение оплаты.":
    "Tell us which pack you purchased and attach your FunPay order number or payment confirmation.",
  "03 — СОГЛАСУЙ ВРЕМЯ.": "03 — SCHEDULE A TIME.",
  "Мы уточним детали по ПК и договоримся о настройке.":
    "We will confirm your PC details and arrange a convenient time for the setup.",
});
Object.assign(ruToEn, {
  "НЕ ЗНАЕШЬ, ЧТО ВЫБРАТЬ?": "NOT SURE WHAT TO PICK?",
  "Скинь характеристики ПК и расскажи, что хочешь улучшить — подскажем подходящий вариант без лишних покупок.":
    "Send us your PC specs and tell us what you want to improve — we’ll point you to the right option without upselling.",
  "ПОДОБРАТЬ ПАК": "HELP ME CHOOSE",
});
Object.assign(ruToEn, {
  "ЛУЧШИЙ ТОВАР": "BEST SELLER",
  "Калибровка цветов": "Color calibration",
  "Фикс любой вашей проблемы с ПК": "Fix any PC-related problem",
  "Новая программа 96L3 для игроков.": "A new 96L3 program for players.",
  "Подробная информация позже": "Detailed information coming later",
  "Функции и возможности ещё раскрываем":
    "Features and capabilities will be revealed later",
  "ПОДРОБНАЯ ИНФОРМАЦИЯ ПОЗЖЕ": "DETAILED INFORMATION COMING SOON",
  СКОРО: "COMING SOON",
});
Object.assign(ruToEn, {
  "ПОДДЕРЖИВАЕМЫЕ ИГРЫ": "SUPPORTED GAMES",
  "ПОДДЕРЖИВАЕМАЯ ИГРА": "SUPPORTED GAME",
});
Object.assign(ruToEn, {
  "ОПТИМИЗАЦИЯ ВСЕГО ПК": "FULL PC OPTIMIZATION",
  "Настройка Windows, системы и компонентов для повышения общей производительности.":
    "Windows, system and hardware tuning for better overall performance.",
  "УГЛУБЛЁННАЯ НАСТРОЙКА ДЛЯ:": "ADVANCED TUNING FOR:",
});

Object.assign(ruToEn, {
  "РАСШИРЕННЫЙ ПАК": "EXTENDED PLAN",
  "Основная настройка для комфортной игры и стабильной работы ПК.":
    "Essential tuning for smoother gaming and stable performance.",
  "Расширенная настройка системы и компонентов с проверкой под нагрузкой.":
    "Advanced system and hardware tuning with load testing.",
  "Настройка Windows и системы": "Windows and system tuning",
  "Оптимизация ПО": "Software optimization",
  "Удаление вредоносного ПО": "Malware removal",
  "Оптимальные параметры запуска": "Optimized launch parameters",
  "Максимальная производительность": "Maximum performance",
  "Насыщенность без посторонних программ":
    "Saturation without third-party software",
  "Полная настройка BIOS": "Complete BIOS tuning",
  "Настройка CPU / GPU": "CPU / GPU tuning",
  "Проверка стабильности системы после настройки":
    "System stability check after tuning",
  "Контроль температур и частот под нагрузкой":
    "Temperature and clock monitoring under load",
  "Подходит для ПК и ноутбуков.": "Suitable for desktops and laptops.",
  "Оплата обсуждается в заказе.":
    "Payment options are discussed in your order.",
  "КУПИТЬ OPTIMIZATION PACK": "BUY OPTIMIZATION PACK",
  "КУПИТЬ OPTI PACK PLUS": "BUY OPTI PACK PLUS",
  "Выбери подходящий пак. Оплатить можно по ссылке на странице товара или обсудить удобный способ в заказе Discord.":
    "Choose a plan. Pay via the product link or discuss another option in your Discord order.",
  "Можно обсудить другой способ оплаты?":
    "Can I discuss another payment method?",
  "Да. Создай заказ в Discord — там обсудим доступные способы оплаты.":
    "Yes. Create a Discord order to discuss payment options.",
  "1. ЗАЙДИ В DISCORD.": "1. JOIN DISCORD.",
  "Присоединись к 96L3 Community по кнопке ниже.":
    "Join 96L3 Community using the button below.",
  "2. ОТКРОЙ РАЗДЕЛ «BUY OPTI».": "2. OPEN “BUY OPTI”.",
  "Нажми кнопку создания заказа и выбери купленный вариант: Optimization Pack, Opti Pack PLUS или ULTRA PACK.":
    "Create an order and select your plan: Optimization Pack, Opti Pack PLUS or ULTRA PACK.",
  "3. ПОДТВЕРДИ ПОКУПКУ В ЗАКАЗЕ.": "3. CONFIRM YOUR PURCHASE.",
  "Напиши, какой пак ты оплатил, приложи номер заказа Oplata.info или чек и укажи свой Discord-ник. Не отправляй данные карты и пароли.":
    "Name the plan you paid for, attach your Oplata.info order number or receipt, and include your Discord handle. Do not share card details or passwords.",
  "4. ДОГОВОРИСЬ О НАСТРОЙКЕ.": "4. ARRANGE YOUR SESSION.",
  "Специалист ответит в заказе, уточнит детали ПК и согласует время. Оптимизация проводится через AnyDesk после вашего согласования.":
    "A specialist will reply in your order, ask about your PC, and arrange a time. Optimization takes place via AnyDesk after you agree.",
  "Выбери способ покупки. Для паков оптимизации после оплаты создай заказ в Discord в разделе «BUY OPTI».":
    "Choose a purchase method. After paying for an optimization plan, create a Discord order in “BUY OPTI”.",
  "ПЕРЕЙТИ К ОПЛАТЕ ↗︎": "PROCEED TO PAYMENT ↗︎",
  "СОЗДАТЬ ЗАКАЗ В DISCORD ↗︎": "CREATE DISCORD ORDER ↗︎",
  "Зайди на сервер 96L3 Community, открой раздел «BUY OPTI» и создай заказ на":
    "Join the 96L3 Community server, open “BUY OPTI”, and create an order for",
  "В заказе укажи купленный пак и приложи номер оплаты или чек. Специалист ответит там же, согласует время и проведёт настройку через AnyDesk.":
    "In the order, specify the plan you bought and attach your payment reference or receipt. A specialist will reply there, arrange a time, and optimize your system via AnyDesk.",
  "Открой BUY OPTI и создай заказ": "Open BUY OPTI and create an order",
  "Приложи номер заказа или чек": "Attach an order number or receipt",
});

Object.assign(ruToEn, {
  "Я ОПЛАТИЛ — ЧТО ДАЛЬШЕ?": "I’VE PAID — WHAT’S NEXT?",
  "ПОСЛЕ ОПЛАТЫ": "AFTER PAYMENT",
  "ЧТО ДЕЛАТЬ ДАЛЬШЕ?": "WHAT HAPPENS NEXT?",
  "Зайди в наш Discord и создай заказ на":
    "Join our Discord and create an order for",
  "купленный товар": "the purchased product",
  "Укажи способ оплаты и приложи подтверждение — дальше мы свяжемся с тобой.":
    "Select your payment method and attach proof of payment — we’ll contact you from there.",
  "Зайди в Discord": "Join Discord",
  "Создай заказ на купленный товар":
    "Create an order for the purchased product",
  "Приложи подтверждение оплаты": "Attach payment confirmation",
});
Object.assign(ruToEn, {
  "БОЛЬШЕ FPS.": "MORE FPS.",
  "БОЛЬШЕ ИГРЫ.": "MORE GAME.",
  "Настроим Windows, BIOS, звук и цвета чтобы твой ПК обрел новые краски.":
    "We’ll fine-tune Windows, BIOS, sound and colors to bring your PC to life.",
  "Выбери, что хочешь улучшить. Все детали заказа и помощь — в нашем Discord.":
    "Choose what you want to improve. Find order details and support in our Discord.",
  "Новый товар в каталоге. Подробности скоро.":
    "A new addition to the catalog. Details coming soon.",
  СКОРО: "COMING SOON",
});
Object.assign(ruToEn, {
  "ОТЗЫВ ИЗ DISCORD": "DISCORD REVIEW",
  "«В шоке от результата. Все сделал четко и быстро. Решил все проблемы.»":
    "“Blown away by the result. Everything was done properly and quickly. All issues were resolved.”",
  "«все супер! Комфортные ребята, хорошо выполнили свою работу. +60фпс с 40-100»":
    "“Everything was great! Nice people who did their job well. +60 FPS, from 40 to 100.”",
  "«+50фпс Игра стала более плавной Рекомендую»":
    "“+50 FPS. The game feels smoother. Recommended.”",
  "«Было 120 фпс стало 180 - 190»": "“Went from 120 FPS to 180–190 FPS.”",
  "ОТЗЫВ ИЗ DISCORD ↗︎": "DISCORD REVIEW ↗︎",
});
const textNodes = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const n = walker.currentNode;
  if (n.parentElement?.closest("script,style")) continue;
  const key = n.nodeValue.trim();
  if (key && ruToEn[key]) textNodes.push({ n, ru: key, en: ruToEn[key] });
}
function setLang(lang) {
  document.documentElement.lang = lang;
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
  textNodes.forEach((x) => {
    const lead = x.n.nodeValue.match(/^\s*/)[0],
      trail = x.n.nodeValue.match(/\s*$/)[0];
    x.n.nodeValue = lead + (lang === "en" ? x.en : x.ru) + trail;
  });
  document.querySelectorAll(".main-nav a").forEach((a) => {
    if (a.classList.contains("nav-discord")) {
      a.childNodes.forEach((n) => {
        if (n.nodeType === 3)
          n.nodeValue = lang === "en" ? " DISCORD" : " ДИСКОРД";
      });
    }
  });
}
// A direct link overrides the language for this visit only.
const languageKey = "96l3-lang-v18";
const linkedLanguage = new URLSearchParams(location.search).get("lang");
setLang(linkedLanguage === "en" || linkedLanguage === "ru"
  ? linkedLanguage
  : readSiteSetting(languageKey) === "en" ? "en" : "ru");
document
  .querySelectorAll("[data-lang]")
  .forEach((b) => b.addEventListener("click", () => {
    setLang(b.dataset.lang);
    saveSiteSetting(languageKey, b.dataset.lang);
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      history.replaceState(history.state, "", url);
    }
  }));
// v22 scroll progress + subtle price response
(() => {
  const bar = document.getElementById("scrollProgress");
  const updateProgress = () => {
    if (!bar) return;
    const max = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    bar.style.width =
      Math.min(100, Math.max(0, (window.scrollY / max) * 100)) + "%";
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();
})();

// v35 floating Discord support
(() => {
  const fab = document.getElementById("supportFab"),
    pop = document.getElementById("supportPopover"),
    close = document.getElementById("supportClose");
  if (!fab || !pop) return;
  const setOpen = (open) => {
    pop.classList.toggle("open", open);
    pop.setAttribute("aria-hidden", String(!open));
    fab.setAttribute("aria-expanded", String(open));
  };
  fab.addEventListener("click", () => setOpen(!pop.classList.contains("open")));
  close?.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
  document.addEventListener("click", (e) => {
    if (
      pop.classList.contains("open") &&
      !pop.contains(e.target) &&
      !fab.contains(e.target)
    )
      setOpen(false);
  });
  const applySupportLang = () => {
    const en = document.documentElement.lang === "en";
    document.getElementById("supportTitle").textContent = en
      ? "NEED HELP?"
      : "НУЖНА ПОМОЩЬ?";
    document.getElementById("supportStatus").textContent = en
      ? "● DISCORD SUPPORT"
      : "● ПОДДЕРЖКА В ДИСКОРД";
    document.getElementById("supportText").textContent = en
      ? "Questions about a service, payment or setup? Message us on Discord — we’ll try to reply as quickly as possible."
      : "Есть вопрос по услуге, оплате или настройке? Напиши нам в Дискорд — постараемся ответить как можно быстрее.";
    document.querySelector("#supportJoin span").textContent = en
      ? "OPEN DISCORD"
      : "ОТКРЫТЬ ДИСКОРД";
    fab.setAttribute("aria-label", en ? "Support" : "Поддержка");
  };
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) =>
      b.addEventListener("click", () => setTimeout(applySupportLang, 0)),
    );
  applySupportLang();
})();

// v37 legal/info footer modal
(() => {
  const modal = document.getElementById("legalModal"),
    title = document.getElementById("legalTitle"),
    content = document.getElementById("legalContent");
  if (!modal) return;
  const pages = {
    terms: {
      ru: [
        "УСЛОВИЯ ИСПОЛЬЗОВАНИЯ",
        "<p>96L3 предоставляет цифровые услуги по настройке ПК, Windows и игровых параметров. Покупая услугу, клиент соглашается предоставить корректную информацию о системе и следовать инструкциям специалиста.</p><h3>РЕЗУЛЬТАТ</h3><p>Производительность зависит от железа, состояния системы, версии игры и других факторов. Указанные на сайте примеры FPS являются демонстрационными и не гарантируют идентичный результат.</p><h3>ДОСТУП И БЕЗОПАСНОСТЬ</h3><p>Не передавайте пароли от аккаунтов. Для оказания услуги может потребоваться согласованный удалённый доступ к ПК; клиент может прекратить сеанс в любой момент.</p>",
      ],
      en: [
        "TERMS OF SERVICE",
        "<p>96L3 provides digital PC, Windows and game-configuration services. By purchasing a service, the customer agrees to provide accurate system information and follow the specialist’s instructions.</p><h3>RESULTS</h3><p>Performance depends on hardware, system condition, game version and other factors. FPS examples shown on the website are illustrative and do not guarantee identical results.</p><h3>ACCESS & SECURITY</h3><p>Do not share account passwords. A mutually agreed remote PC session may be required to provide the service; the customer may end the session at any time.</p>",
      ],
    },
    refund: {
      ru: [
        "ПОЛИТИКА ВОЗВРАТОВ",
        "<p>Если услуга ещё не начата, напишите нам в Discord с данными заказа — возможность отмены и возврата рассматривается с учётом способа оплаты и правил платёжной площадки.</p><h3>ПОСЛЕ НАЧАЛА РАБОТ</h3><p>После начала индивидуальной настройки или передачи цифровых материалов возможность полного возврата может быть ограничена, поскольку услуга уже частично или полностью оказана.</p><h3>ПРОБЛЕМА С УСЛУГОЙ</h3><p>Если возникла техническая проблема, сначала свяжитесь с поддержкой. Мы проверим ситуацию и постараемся исправить проблему или предложить подходящее решение.</p>",
      ],
      en: [
        "REFUND POLICY",
        "<p>If the service has not started, contact us on Discord with your order details. Cancellation and refund availability depends on the payment method and the rules of the payment platform used.</p><h3>AFTER WORK STARTS</h3><p>Once individual configuration work has begun or digital materials have been delivered, eligibility for a full refund may be limited because the service has already been partially or fully provided.</p><h3>SERVICE ISSUES</h3><p>If you experience a technical issue, contact support first. We will review the situation and try to fix the issue or offer an appropriate solution.</p>",
      ],
    },
    privacy: {
      ru: [
        "КОНФИДЕНЦИАЛЬНОСТЬ",
        "<p>96L3 запрашивает только информацию, необходимую для заказа и оказания услуги: например, Discord-контакт, характеристики ПК и сведения о проблеме.</p><h3>ПЛАТЕЖИ</h3><p>96L3 не запрашивает и не хранит полные данные банковских карт. Оплата через сторонние площадки обрабатывается соответствующим платёжным сервисом.</p><h3>КОРЗИНА</h3><p>Состав корзины, промокод, язык и валюта сохраняются в твоём браузере. Для оформления заказа мы используем Discord и внешнюю платёжную страницу.</p><h3>ТЕХНИЧЕСКИЕ ДАННЫЕ</h3><p>Информация о конфигурации ПК используется для выполнения заказа и поддержки. Не отправляйте пароли, коды двухфакторной аутентификации или другие секретные данные.</p>",
      ],
      en: [
        "PRIVACY",
        "<p>96L3 requests only information needed to process an order and provide the service, such as a Discord contact, PC specifications and details of the issue.</p><h3>PAYMENTS</h3><p>96L3 does not request or store full bank-card details. Payments made through third-party platforms are processed by the respective payment provider.</p><h3>CART</h3><p>Your browser saves your cart, promo code, language and currency. Orders use Discord and an external payment page.</p><h3>TECHNICAL DATA</h3><p>PC configuration information is used to fulfil the order and provide support. Do not send passwords, two-factor authentication codes or other secret credentials.</p>",
      ],
    },
    contacts: {
      ru: [
        "КОНТАКТЫ",
        '<p>По вопросам перед покупкой, оплате, заказам и поддержке быстрее всего связаться с нами через Discord.</p><p><strong>Discord:</strong> <a href="https://discord.gg/96l3pub" target="_blank" rel="noopener">96L3 Community ↗︎</a></p><p><strong>TikTok:</strong> <a href="https://www.tiktok.com/@bas1a1337" target="_blank" rel="noopener">@bas1a1337 ↗︎</a></p>',
      ],
      en: [
        "CONTACTS",
        '<p>For pre-sale questions, payments, orders and support, the fastest way to reach us is through Discord.</p><p><strong>Discord:</strong> <a href="https://discord.gg/96l3pub" target="_blank" rel="noopener">96L3 Community ↗︎</a></p><p><strong>TikTok:</strong> <a href="https://www.tiktok.com/@bas1a1337" target="_blank" rel="noopener">@bas1a1337 ↗︎</a></p>',
      ],
    },
  };
  const open = (k) => {
    const lang = document.documentElement.lang === "en" ? "en" : "ru",
      d = pages[k][lang];
    title.textContent = d[0];
    content.innerHTML = d[1];
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  };
  const close = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };
  document
    .querySelectorAll("[data-legal]")
    .forEach((b) => b.addEventListener("click", () => open(b.dataset.legal)));
  document
    .querySelectorAll("[data-legal-close]")
    .forEach((b) => b.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) close();
  });
})();

// Product-specific copy follows the existing RU/EN switch.
function renderShopCopy() {
  const en = document.documentElement.lang === "en";
  document
    .querySelectorAll("[data-shop-ru]")
    .forEach(
      (el) => (el.textContent = en ? el.dataset.shopEn : el.dataset.shopRu),
    );
  document
    .querySelectorAll(".graphics-card [data-ru][data-en]")
    .forEach((el) => (el.textContent = en ? el.dataset.en : el.dataset.ru));
  renderPurchase();
}
document
  .querySelectorAll("[data-lang]")
  .forEach((el) => el.addEventListener("click", renderShopCopy));
renderShopCopy();

// Keep the floating help control clear of important page content.
let framePending = false;
function syncFloatingHelp() {
  framePending = false;
  const fab = document.getElementById("supportFab");
  if (fab) {
    const y = innerHeight - 42;
    const overlap =
      innerWidth < 1400 &&
      fab.getAttribute("aria-expanded") !== "true" &&
      ["heroRig", "heroStats", "services", "reviews", "faq", "media"].some((id) => {
        const rect = document.getElementById(id).getBoundingClientRect();
        return rect.top < y + 32 && rect.bottom > y - 32;
      });
    fab.classList.toggle("over-card", overlap);
  }
}
function queueFloatingHelp() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(syncFloatingHelp);
  }
}
["resize", "scroll", "hashchange", "load"].forEach((type) =>
  window.addEventListener(type, queueFloatingHelp, { passive: true }),
);
new ResizeObserver(queueFloatingHelp).observe(document.body);
queueFloatingHelp();
// Keep language and currency controls in sync with their visible state.
function syncHeaderControls() {
  document
    .querySelectorAll("[data-lang]")
    .forEach((btn) =>
      btn.setAttribute(
        "aria-pressed",
        String(btn.classList.contains("active")),
      ),
    );
  currencyToggle?.setAttribute(
    "aria-expanded",
    String(currencyMenu?.classList.contains("open")),
  );
}
new MutationObserver(syncHeaderControls).observe(currencyMenu, {
  attributes: true,
  attributeFilter: ["class"],
});
document
  .querySelectorAll("[data-lang]")
  .forEach((btn) => btn.addEventListener("click", syncHeaderControls));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && currencyMenu?.classList.contains("open")) {
    currencyMenu.classList.remove("open");
    currencyToggle?.focus();
  }
});
syncHeaderControls();

// A tree-shaped trigger for the seasonal coupon.
(() => {
  const toggle = document.getElementById("giftToggle"),
    panel = document.getElementById("giftCoupon"),
    copy = document.getElementById("giftCopy"),
    status = document.getElementById("giftStatus");
  let copyState = "",
    copyAttempt = 0;
  const english = () => document.documentElement.lang === "en";
  function render() {
    panel
      .querySelectorAll("[data-gift-ru]")
      .forEach(
        (el) =>
          (el.textContent = english() ? el.dataset.giftEn : el.dataset.giftRu),
      );
    status.textContent =
      copyState === "copied"
        ? english()
          ? "Copied!"
          : "Скопировано!"
        : copyState === "manual"
          ? english()
            ? "Select and copy the code above."
            : "Выдели и скопируй код выше."
          : "";
  }
  function close(restoreFocus = false) {
    copyAttempt++;
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    copyState = "";
    render();
    if (restoreFocus) toggle.focus();
  }
  toggle.addEventListener("click", () => {
    const open = panel.hidden;
    if (open) {
      copyState = "";
      render();
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
    } else close();
  });
  document
    .getElementById("giftClose")
    .addEventListener("click", () => close(true));
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !e.target.closest(".holiday-gift")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) close(true);
  });
  copy.addEventListener("click", async () => {
    const attempt = ++copyAttempt;
    let result;
    try {
      await navigator.clipboard.writeText(
        document.getElementById("giftCode").textContent.trim(),
      );
      result = "copied";
    } catch {
      result = "manual";
    }
    if (attempt === copyAttempt) {
      copyState = result;
      render();
    }
  });
  document
    .querySelectorAll("[data-lang]")
    .forEach((btn) => btn.addEventListener("click", render));
  render();
})();
