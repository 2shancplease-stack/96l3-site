(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    { products, goods, title, valid, price } = window.SHOP;
  const feature = $("#permFeature"),
    help = $(".pack-help");
  const en = () => document.documentElement.lang === "en",
    t = (ru, eng) => (en() ? eng : ru);
  const cart = $("#cartPanel"),
    page = $("#packPage"),
    home = $("#top"),
    store = $("#newStore"),
    defaultTitle = document.title;
  const storage = "96l3.shop.v2";
  const invite = "https://discord.gg/96l3pub";
  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  };
  let cache = read(storage),
    ids = valid(cache.ids) ? cache.ids : [],
    promo = cache.promo === "WINTER" ? "WINTER" : "";
  let category = "all",
    mode = "cart";
  function money(n) {
    const c = currencyRates[activeCurrency];
    return (
      c.symbol +
      (c.decimals
        ? (n / 100).toFixed(2)
        : Math.round((n * c.rate) / 100).toLocaleString("ru-RU"))
    );
  }
  function save(light = false) {
    localStorage.setItem(storage, JSON.stringify({ ids, promo }));
    if (light) syncButtons();
    else refresh();
  }
  function art(g) {
    if (g.featured)
      return '<div class="artwell"><img src="assets/n96_blue_flame.png" alt="" width="42" height="42"></div>';
    return (
      '<div class="artwell" style="--ink:' +
      g.color +
      '">' +
      packArt(g) +
      "</div>"
    );
  }
  function amount(g) {
    return (
      '<span class="unit">' +
      (g.old ? "<del>" + money(g.old) + "</del>" : "") +
      money(g.price) +
      "</span>"
    );
  }
  function cta(g) {
    return (
      '<button class="hot" data-add="' +
      g.id +
      '">' +
      (ids.includes(g.id)
        ? t("В корзине ✓", "In cart ✓")
        : t("В корзину ＋", "Add to cart ＋")) +
      "</button>"
    );
  }
  let access = ids.includes("lifetime") ? "lifetime" : "graphics";
  function purchaseBar(item) {
    const graphics = item.id === "graphics";
    const g = graphics ? products[access] : item;
    const plans = graphics
      ? `<div class="term" role="group" aria-label="${t("Срок доступа", "Access period")}">${["graphics", "lifetime"].map((k) => `<button data-period="${k}" aria-pressed="${access === k}">${k === "graphics" ? t("3 дня", "3 days") : t("Навсегда", "Lifetime")}</button>`).join("")}</div>`
      : "";
    return `<div class="tile-bottom"><div class="offer-line">${amount(g)}${plans}</div><div class="offer-actions"><a class="detail-link" href="#/pack/${g.id}" aria-label="${t("Посмотреть подробнее", "View details")} — ${g.name}">${t("Посмотреть подробнее", "View details")}</a>${cta(g)}</div></div>`;
  }
  function renderStore() {
    let tab = (id, ru, eng) =>
      '<button data-tab="' +
      id +
      '" aria-pressed="' +
      (category === id) +
      '">' +
      t(ru, eng) +
      "</button>";
    store.innerHTML = `<div class="store-head"><div><div class="cap">01 &nbsp; / &nbsp; 96L3 STORE</div><h2>${t("ВЫБЕРИ СВОЙ <em>АПГРЕЙД</em>", "CHOOSE YOUR <em>UPGRADE</em>")}</h2></div>
 <div class="tabs">${tab("all", "Все", "All")}${tab("pc", "Оптимизация", "PC tuning")}${tab("games", "Игры", "Gaming")}</div></div>
 <div class="tiles">${goods
   .filter(
     (g) =>
       category === "all" ||
       (g.tag.startsWith("PC") ? "pc" : "games") === category,
   )
   .map(
     (g) => `
 <article class="tile" style="--ink:${g.color}"><a class="tile-info" href="#/pack/${g.id === "graphics" ? access : g.id}"><div class="cap">${g.tag}<span>↗︎</span></div>
 ${art(g)}<h3>${g.name}</h3><p>${t(g.ru, g.en)}</p></a>
 ${purchaseBar(g)}</article>`,
   )
   .join("")}</div>`;
    store.insertBefore(feature, store.querySelector(".tiles"));
    feature.hidden = category !== "all";
    const grid = store.querySelector(".tiles");
    grid.classList.add("group-" + category);
    grid.append(help);
  }
  const currentItem = () => {
    const id = location.hash.match(/^#\/pack\/([a-z]+)$/)?.[1];
    return Object.hasOwn(products, id) && !products[id].featured ? products[id] : null;
  };
  function renderPage(g) {
    document.title = title(g.id, en()) + " • 96L3";
    const alt = ["graphics", "lifetime"].includes(g.id);
    const options = alt
      ? ["graphics", "lifetime"]
      : g.tag.startsWith("PC")
        ? ["standard", "plus", "ultra"]
        : [];
    page.innerHTML = `<a class="back" href="#services">← &nbsp;${t("Все услуги", "All services")}</a>
 <section class="product" style="--ink:${g.color}">
 <div class="stage"><div class="cap">96L3 &nbsp; / &nbsp; WINTER</div>${art(g)}<span>${g.tag}</span></div>
 <div class="details"><div class="cap">${g.tag}</div><h1>${g.name}</h1><p>${t(g.ru, g.en)}</p>
 ${options.length ? '<div class="variants">' + options.map((id) => '<a href="#/pack/' + id + '" aria-current="' + (g.id === id ? "page" : "false") + '">' + (alt ? (id === "graphics" ? t("3 дня", "3 days") : t("Навсегда", "Lifetime")) : id.toUpperCase()) + "</a>").join("") + "</div>" : ""}
 <ul>${t(g.details, g.info)
   .split("|")
   .map((v) => "<li>" + v + "</li>")
   .join("")}</ul>
 ${g.id === "bass" ? '<a class="back" target="_blank" rel="noopener" href="https://www.tiktok.com/@bas1a1337/video/7654155367630310664">' + t("Послушать пример ↗︎", "Audio demo ↗︎") + "</a>" : ""}
 <div class="product-row">${amount(g)}${cta(g)}</div>
 <button class="outline" data-buy="${g.id}">${t("Купить сейчас", "Buy now")} →</button>
 <p class="note">${g.tag.startsWith("PC") ? t("После оплаты согласуем время в Discord. Настройка проходит через AnyDesk.", "After payment, arrange a time in Discord. Setup is done via AnyDesk.") : t("После оплаты отправь номер заказа в Discord 96L3.", "After payment, share your order number in the 96L3 Discord.")}</p>
 </div></section>`;
  }
  const notice = $("#bagNotice");
  let noticeTimer;
  function dismiss() {
    clearTimeout(noticeTimer);
    notice.hidden = true;
  }
  function notify(id, state) {
    dismiss();
    notice.querySelector("strong").textContent =
      state === "same" ? t("Уже в корзине", "Already in cart") :
      state === "swap" ? t("Вариант в корзине изменён", "Cart option updated") :
      t("Добавлено в корзину", "Added to cart");
    notice.querySelector("span").textContent = title(id, en());
    notice.querySelector("button").textContent = t("Открыть →", "View cart →");
    notice.hidden = false;
    noticeTimer = setTimeout(dismiss, 3200);
  }
  notice.addEventListener("focusin", () => clearTimeout(noticeTimer));
  notice.addEventListener("focusout", dismiss);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !notice.hidden) dismiss();
  });
  function syncButtons() {
    $("#bagCount").textContent = ids.length;
    $("#bag").classList.toggle("filled", ids.length > 0);
    for (const button of document.querySelectorAll("button[data-add]")) {
      const id = button.dataset.add, inBag = ids.includes(id);
      const label = inBag ? t("В корзине", "In cart") : t("В корзину", "Add to cart");
      button.classList.toggle("in-bag", inBag);
      button.setAttribute("aria-label", label + " — " + title(id, en()));
      if (button.classList.contains("plan-add")) {
        button.querySelector("span").textContent = label;
        button.title = button.getAttribute("aria-label");
      } else {
        button.textContent = label + (inBag ? " ✓" : " ＋");
      }
    }
  }
  function refresh() {
    renderStore();
    if (currentItem() && !cart.open) renderPage(currentItem());
    syncButtons();
    if (cart.open) drawCart();
  }
  function navigate() {
    dismiss();
    const g = currentItem(),
      was = !page.hidden;
    if (cart.open) cart.close();
    page.hidden = !g;
    home.hidden = !!g;
    if (!g) page.replaceChildren();
    if (g) {
      renderPage(g);
      scrollTo({ top: 0, behavior: "instant" });
    } else {
      document.title = defaultTitle;
      if (was)
        requestAnimationFrame(() =>
          document
            .getElementById(location.hash.slice(1) || "top")
            ?.scrollIntoView({ behavior: "instant" }),
        );
    }
    if (location.hash === "#cart") openCart();
  }
  function add(id, buy) {
    if (!Object.hasOwn(products, id)) return;
    const isGraphics = ["graphics", "lifetime"].includes(id);
    const previous = ids.findIndex(k => isGraphics
      ? ["graphics", "lifetime"].includes(k)
      : products[id].featured ? products[k].featured : id === k);
    let state = "same";
    if (previous < 0) {
      ids.push(id);
      state = "new";
    } else if (ids[previous] !== id) {
      ids[previous] = id;
      state = "swap";
    }
    if (isGraphics && access !== id) {
      access = id;
      const tile = store.querySelector("[data-period]")?.closest(".tile");
      if (tile) {
        tile.querySelector(".tile-info").href = "#/pack/" + id;
        tile.querySelector(".tile-bottom").outerHTML = purchaseBar(products.graphics);
      }
    }
    if (state !== "same") save(true);
    if (buy) openCart("pay");
    else notify(id, state);
  }
  const payLink = (id) =>
    "https://oplata.info/asp2/pay_wm.asp?id_d=" +
    products[id].link +
    "&lang=" +
    (en() ? "en-US" : "ru-RU");
  function openCart(next = "cart") {
    dismiss();
    mode = next;
    drawCart();
    if (!cart.open) cart.showModal();
    document.body.classList.add("bag-open");
    cart.scrollTop = 0;
  }
  cart.addEventListener("close", () => {
    document.body.classList.remove("bag-open");
    if (currentItem()) renderPage(currentItem());
    if (location.hash === "#cart")
      history.replaceState(null, "", location.pathname + location.search);
  });
  cart.addEventListener("click", (e) => {
    if (e.target === cart && e.clientX < cart.getBoundingClientRect().left)
      cart.close();
  });
  function rows() {
    return ids
      .map(
        (k) =>
          `<div class="basket-line">${art(products[k])}<div><a href="${products[k].featured ? "#services" : "#/pack/" + k}" ${products[k].featured ? "data-browse" : ""}>${title(k, en())}</a><span>${money(products[k].price)}</span></div><button class="close-x" data-del="${k}" aria-label="${t("Удалить", "Remove")} ${title(k, en())}">×</button></div>`,
      )
      .join("");
  }
  function lineValue(id, code) {
    const cents = price([id], code).total,
      c = currencyRates[activeCurrency];
    return c.decimals ? cents : Math.round((cents * c.rate) / 100);
  }
  function formatLines(value) {
    return activeCurrency === "USD"
      ? money(value)
      : currencyRates[activeCurrency].symbol + value.toLocaleString("ru-RU");
  }
  function totals() {
    const amount = (code) =>
      ids.reduce((sum, id) => sum + lineValue(id, code), 0);
    const full = amount(""),
      final = amount(promo);
    const sub = price(ids, promo);
    return `<div class="cost"><span>${t("Стоимость", "Subtotal")}</span><b>${formatLines(full)}</b></div>
 ${promo ? '<div class="cost saving"><span>WINTER &nbsp; −20%</span><b>−' + formatLines(full - final) + "</b></div>" : ""}
 <div class="cost total"><span>${t("Итого", "Total")}</span><b>${formatLines(final)}</b></div>${activeCurrency === "USD" ? "" : '<p class="note">' + t("Ориентировочно. В долларах США ", "Estimated. In USD ") + "$" + (sub.total / 100).toFixed(2) + "</p>"}`;
  }
  function coupon() {
    return promo
      ? `<button class="deal" data-clear>WINTER &nbsp; −20% <span>${t("Убрать", "Remove")} ×</span></button>`
      : `<form id="coupon"><input autocomplete="off" name="code" maxlength="24" placeholder="${t("Промокод", "Promo code")}" aria-label="${t("Промокод", "Promo code")}" required><button class="outline">${t("Применить", "Apply")}</button></form><div id="codeError" role="status"></div>`;
  }
  function drawCart() {
    const head =
      mode === "cart" ? t("Корзина", "Cart") : t("Оформление", "Checkout");
    $("#cartBody").innerHTML =
      `<div class="drawer-head"><div><div class="cap">96L3 &nbsp; / &nbsp; STORE</div><h2 id="cartLabel">${head}</h2></div><button class="close-x" data-close aria-label="${t("Закрыть", "Close")}">×</button></div>
 <div id="cartAlert" role="status"></div>
 ${
   !ids.length
     ? `<div class="empty">${art(products.standard)}<h3>${t("Здесь пока пусто", "Your cart is empty")}</h3>${promo ? coupon() : ""}<a href="#services" data-browse class="hot">${t("Выбрать пак", "Browse packs")} →</a></div>`
     : mode === "pay"
       ? checkout()
       : `<div class="basket">${rows()}</div>${coupon()}${totals()}
 <button class="hot wide" data-pay>${t("Оформить заказ", "Checkout")} →</button><button class="soft" data-close>${t("Продолжить покупки", "Keep shopping")}</button>`
 }`;
  }
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "coupon") return;
    e.preventDefault();
    if (e.target.elements.code.value.trim().toUpperCase() !== "WINTER") {
      $("#codeError").textContent = t(
        "Проверь промокод",
        "Check your promo code",
      );
      return;
    }
    promo = "WINTER";
    save();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button,a");
    if (!b) return;
    const d = b.dataset;
    if (b.id === "bag" || "viewCart" in d) openCart();
    if (b.matches(".buy, [data-lang], [data-currency], #giftToggle, [data-tab]")) dismiss();
    if (b.id === "takeDeal") {
      promo = "WINTER";
      save();
      $("#giftClose").click();
      openCart();
    }
    if (d.tab) {
      category = d.tab;
      renderStore();
      syncButtons();
    }
    if (d.period) {
      access = d.period;
      const tile = b.closest(".tile");
      tile.querySelector(".tile-info").href = "#/pack/" + access;
      tile.querySelector(".tile-bottom").outerHTML = purchaseBar(
        products.graphics,
      );
      tile
        .querySelector('[data-period="' + access + '"]')
        .focus({ preventScroll: true });
    }
    if (d.add) add(d.add, false);
    if (d.buy) add(d.buy, true);
    if (d.del) {
      ids = ids.filter((id) => id !== d.del);
      mode = "cart";
      save();
    }
    if ("clear" in d) {
      promo = "";
      save();
    }
    if ("close" in d || "browse" in d) cart.close();
    if ("pay" in d) openCart("pay");
    if ("edit" in d) openCart();
    if (b.closest("#cartPanel") && b.getAttribute("href") === location.hash)
      cart.close();
    if (d.lang || d.currency) refresh();
  });
  window.addEventListener("hashchange", navigate);
  window.addEventListener("storage", (e) => {
    if (e.key !== storage) return;
    dismiss();
    cache = read(storage);
    ids = valid(cache.ids) ? cache.ids : [];
    promo = cache.promo === "WINTER" ? "WINTER" : "";
    refresh();
  });
  const discord = () =>
    `<a class="outline" href="${invite}" rel="noopener" target="_blank">${t("Открыть Discord", "Open Discord")} ↗︎</a>`;
  function payment(id, code) {
    const label = t("Оплатить", "Pay") + " ↗︎";
    const action = "https://oplata.info/asp2/pay.asp";
    if (!code)
      return `<a href="${payLink(id)}" target="_blank" rel="noopener" class="hot">${label}</a>`;
    return `<form class="payment" action="${action}" target="_blank" rel="noopener" method="post">
 <input type="hidden" name="id_d" value="${products[id].link}"><input type="hidden" name="lang" value="${en() ? "en-US" : "ru-RU"}">
 <input type="hidden" name="typecurr" value="${activeCurrency === "RUB" ? "RUB" : "USD"}">
 ${code ? '<input type="hidden" name="promocode" value="WINTER">' : ""}
 <button class="hot">${label}</button></form>`;
  }
  const advice = (code) =>
    `<p class="note">${t("Каждый товар оплачивается отдельно на Oplata.info.", "Pay for each item separately on Oplata.info.")} ${code ? t("Передаём WINTER. Проверь скидку 20% до оплаты. Если её нет, напиши в Discord.", "We send WINTER. Check for 20% off before paying. Contact Discord if missing.") : t("Проверь итог на странице оплаты.", "Check the final price on the payment page.")}</p>`;
  function checkout() {
    const items = ids
      .map(
        (id) =>
          `<div class="payout"><div>${title(id, en())}<small>${money(price([id], promo).total)}</small></div>${payment(id, promo)}</div>`,
      )
      .join("");
    return `<button class="soft" data-edit>← ${t("Изменить корзину", "Edit cart")}</button>
    ${advice(promo)}${items}${totals()}
    <div class="info-box">${t("После оплаты открой тикет в Discord и приложи чек или номер покупки. Для оптимизации выбери BUY OPTI.", "After payment, open a Discord ticket and attach your receipt or invoice number. For PC tuning, choose BUY OPTI.")}</div>
    <button class="outline" data-copy>${t("Скопировать состав заказа", "Copy order details")}</button><br>${discord()}
    <button class="soft" data-reset>${t("Очистить корзину", "Clear cart")}</button>`;
  }
  function fail(message) {
    $("#cartAlert").textContent = message;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("reset" in d) {
      ids = [];
      promo = "";
      mode = "cart";
      save();
    }
    if ("copy" in d) {
      const summary = [
        "96L3",
        ...ids.map((id) => title(id, en())),
        promo,
        "$" + (price(ids, promo).total / 100).toFixed(2),
      ]
        .filter(Boolean)
        .join(" · ");
      navigator.clipboard
        ?.writeText(summary)
        .then(() => (b.textContent = t("Скопировано ✓", "Copied ✓")))
        .catch(() => fail(summary)) ?? fail(summary);
    }
  });
  refresh();
  navigate();
})();
