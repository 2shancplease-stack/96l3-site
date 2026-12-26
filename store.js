(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    { products, goods, title, readable, price, tier, tiers, licenses, licenseMark } = window.SHOP;
  const help = $(".pack-help");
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
    ids = readable(cache.ids) ? cache.ids : [],
    promo = cache.promo === "WINTER" ? "WINTER" : "";
  let category = "all",
    mode = "cart";
  function money(n) {
    const c = currencyRates[activeCurrency];
    return (
      c.symbol +
      (c.decimals ? (n / 100).toFixed(2) : Math.round((n * c.rate) / 100).toLocaleString("ru-RU"))
    );
  }
  function save(light = false) {
    saveSiteSetting(storage, JSON.stringify({ ids, promo }));
    if (light) syncButtons();
    else refresh();
  }
  function art(g) {
    if (g.featured)
      return '<div class="artwell license-icon">'+licenseMark(g.id)+'</div>';
    return '<div class="artwell" style="--ink:' + g.color + '">' + packArt(g) + "</div>";
  }
  // Use the very same cent rounding and currency conversion as checkout.
  function offer(id) {
    const original = products[id].price;
    const final = price([id], promo).total;
    return { code: promo, current: money(final), regular: money(original) };
  }
  window.SHOP.offer = offer;
  function amount(g) {
    const o = offer(g.id);
    if (!o.code)
      return (
        '<span class="unit">' + (g.old ? "<del>" + money(g.old) + "</del>" : "") + o.current + "</span>"
      );
    return `<span class="unit is-sale">
      <span class="sale-pair"><b>${o.current}</b><del>${o.regular}</del></span>
      <small class="offer-tag">${o.code} −20%</small>
    </span>`;
  }
  const picked = {};
  function syncLicenses() {
    for (const [family, options] of Object.entries(licenses)) {
      picked[family] = options.find(id => ids.includes(id)) || options[0];
    }
  }
  syncLicenses();
  function selectLicense(id) {
    const family = products[id].family;
    if (!family || picked[family] === id) return;
    picked[family] = id;
    const tile = store.querySelector('[data-family="' + family + '"]');
    if (tile) {
      tile.outerHTML = licenseTile(family);
      window.licenseDecks?.sync();
    }
  }
  function ticket(g, detail) {
    const term = en() ? g.labelEn : g.label;
    const stamp = g.id === "permlife" ? "∞" : g.id === "permone" ? "1×" : g.id.slice(4) + "D";
    const name = g.name.toUpperCase();
    const mark = g.family === "perm" ? licenseMark(g.id) :
      `<svg class="dial" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">
         <circle cx="32" cy="32" r="26" stroke-width="4.3"/>
         <path d="M32 11v2m21 19h-2M32 53v-2M11 32h2" stroke-width="2.5"/>
         <path class="hour" d="M32 32l10 5" stroke-width="4.7"/>
         <path class="minute" d="M32 32V16" stroke-width="4.2"/>
       </svg>`;
    return `<div class="license-deck" data-scene="${detail ? 'page' : 'shelf'}-${g.family}" data-variant="${g.id}" aria-hidden="true">
      <div class="pass-orbit"><i></i><i></i></div>
      <div class="pass-slot" data-side="left" data-layer="front">
        <div class="license-pass pass-main">
          <strong>96L3<i>.</i></strong><div class="license-symbol">${mark}</div>
          <div class="license-caption"><small>${name}</small><b>${term}</b></div>
          <div class="license-code"></div>
        </div>
      </div>
      <div class="pass-slot" data-side="right" data-layer="back">
        <div class="license-pass pass-foil">
          <strong>96L3<i>.</i></strong>
          <svg class="pass-chip" viewBox="0 0 50 38" aria-hidden="true"><rect x="1" y="1" width="48" height="36" rx="8" fill="currentColor"/><path d="M17 1v10l-5 5v6l5 5v10M33 1v10l5 5v6l-5 5v10M17 11h16M17 27h16M1 16h11m26 0h11M1 22h11m26 0h11" fill="none" stroke="#382a67" stroke-width="1.5"/></svg>
          <div class="pass-stamp">${stamp}</div>
          <div class="license-caption"><small>${name}</small><b>${term}</b></div>
        </div>
      </div>
    </div>`;
  }
  function deckNav(g) {
    const ids = licenses[g.family], index = ids.indexOf(g.id);
    const dir = (step, label) => `<button type="button" data-turn="${step}" aria-label="${label}">
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true">
       <path d="M3 10h14m-6-6 6 6-6 6"/>
      </svg></button>`;
    return `<div class="license-nav" role="group" aria-label="${g.name} · ${t('Выбор тарифа','Select a plan')}">
      ${dir(-1,t("Предыдущий тариф","Previous plan"))}
      <output aria-live="polite">0${index+1} <i>/ 0${ids.length}</i></output>
      ${dir(1,t("Следующий тариф","Next plan"))}
      <button type="button" data-pause-deck aria-label="${t("Приостановить анимацию","Pause animation")}"><i></i></button>
    </div>`;
  }
  function licenseOptions(g, detail) {
    const choices = licenses[g.family].map(id => {
      const current = g.id === id, item = products[id], o = offer(id);
      const label = en() ? item.labelEn : item.label;
      const body = `<span>${label}</span><b>${o.current}</b>${o.code ? "<del>"+o.regular+"</del>" : ""}`;
      return detail
        ? `<a href="#/pack/${id}" aria-current="${current ? 'page' : 'false'}">${body}</a>`
        : `<button type="button" aria-pressed="${current}" data-option="${id}">${body}</button>`;
    });
    return `<div class="license-options" role="group" aria-label="${g.name} · ${t("Тарифы","Options")}">${choices.join("")}</div>`;
  }
  function licenseSummary(g) {
    return g.family === "perm"
      ? t("Разовое использование или бессрочная лицензия.", "Choose one use or a lifetime license.")
      : t("Временная лицензия на 1, 3, 7 или 30 дней.", "Temporary access for 1, 3, 7 or 30 days.");
  }
  function licenseTile(family) {
    const g = products[picked[family]];
    return `<article class="license-tile" data-family="${family}" style="--ink:${g.color}">
      <div class="license-intro">
        <a class="license-copy" href="#/pack/${g.id}">
          <h3>${family === 'perm' ? 'PERM' : 'TEMP'}<br><em>SPOOFER</em></h3>
          <p>${licenseSummary(g)}</p>
        </a>
        <div class="license-illustration">
          <a class="license-art-link" href="#/pack/${g.id}" tabindex="-1" aria-hidden="true">${ticket(g,false)}</a>
          ${deckNav(g)}
        </div>
      </div>
      ${promo ? '<small class="offer-tag">'+promo+' −20%</small>' : ""}
      ${licenseOptions(g,false)}
      <div class="license-actions"><a class="detail-link" href="#/pack/${g.id}" aria-label="${t("Подробнее","Details")} — ${g.name}">${t("Подробнее","Details")}</a>${cta(g)}</div>
    </article>`;
  }
  function licenseDetail(g) {
    const perm = g.family === "perm";
    const note = !perm
      ? t("Доступ на выбранный срок. После окончания срока для продолжения понадобится новая лицензия.",
          "Access lasts for the selected period. To continue after it expires, purchase a new license.")
      : g.id === "permone"
        ? t("Одно использование с постоянным результатом. Для повторного запуска понадобится новая лицензия.",
            "One use with lasting changes. A second use requires another license.")
        : t("Бессрочная лицензия для повторного использования без продления срока.",
            "A lifetime license for repeated use with no renewal required.");
    const other = perm ? "temp" : "perm";
    return `<section class="product license-detail" data-family="${g.family}" style="--ink:${g.color}">
     <div class="stage"><div class="artwell">${ticket(g,true)}</div>${deckNav(g)}</div>
     <div class="details">
      <h1 tabindex="-1">${g.name}</h1>
      <p>${note}</p>
      <h2>${perm ? t("Тип лицензии","License type") : t("Срок доступа","Access period")}</h2>
      ${licenseOptions(g,true)}
      <div class="product-row">${amount(g)}${cta(g)}</div>
      <button type="button" class="outline buy" data-plan="${g.id}" data-kind="spoofer"
        data-name="${title(g.id)}" data-name-en="${title(g.id,true)}" data-url="${payLink(g.id)}">${t("Купить сейчас", "Buy now")} →</button>
      <a class="license-other" href="#/pack/${picked[other]}">${t("Посмотреть","View")} ${products[picked[other]].name} →</a>
     </div>
    </section>`;
  }
  function paintCoupon() {
    const gift = $("#giftToggle");
    gift.classList.toggle("has-offer", !!promo);
    gift.title = promo ? t("WINTER −20% применён", "WINTER −20% applied") : "WINTER −20%";
  }
  function cta(g) {
    return (
      '<button class="hot" data-add="' +
      g.id +
      '">' +
      (ids.includes(g.id) ? t("В корзине ✓", "In cart ✓") : t("В корзину ＋", "Add to cart ＋")) +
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
  function compareControl() {
    return `<button type="button" class="compare-trigger" data-compare aria-haspopup="dialog" aria-controls="packCompare">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <rect x="2.8" y="7" width="7.1" height="13" rx="1.8"/><rect x="14" y="4" width="7.1" height="16" rx="1.8"/>
      </svg>${t("Сравнить паки", "Compare packs")}
    </button>`;
  }
  // Keep the V11 grid geometry. The coloured pass lives inside the
  // illustration slot, so the whole tile is a single link again.
  function passTile(g) {
    const target = g.id === "graphics" ? access : g.id;
    return `<article class="tile" data-pack="${g.id}" style="--ink:${g.color}">
      <a class="tile-info" href="#/pack/${target}">
        <div class="cap"><span aria-hidden="true">↗︎</span></div>
        <div aria-hidden="true" class="artwell pass-mini">
          <div class="mini-plane">
            <div class="mini-face">
              <strong class="mini-brand">96L3<span>.</span></strong>
              <i class="mini-bars"></i>
              <div class="mini-stamp">${packArt(g)}</div>
            </div>
          </div>
        </div>
        <h3>${g.name}</h3>
        <p>${t(g.ru, g.en)}</p>
      </a>
      ${purchaseBar(g)}
    </article>`;
  }
  function updatePass(tile, id) {
    tile.querySelector(".tile-info").href = "#/pack/" + id;
    tile.querySelector(".tile-bottom").outerHTML = purchaseBar(products.graphics);
  }
  function renderStore() {
    let tab = (id, ru, eng) =>
      '<button data-tab="' + id + '" aria-pressed="' + (category === id) + '">' + t(ru, eng) + "</button>";
    store.innerHTML = `<div class="store-head"><div><h2>${t("ВЫБЕРИ СВОЙ <em>АПГРЕЙД</em>", "CHOOSE YOUR <em>UPGRADE</em>")}</h2></div>
 <div class="catalog-tools"><div class="tabs">${tab("all", "Все", "All")}${tab("pc", "Оптимизация", "PC tuning")}${tab("games", "Игры", "Gaming")}</div>${category === "games" ? "" : compareControl()}</div></div>
 ${category === "pc" ? "" : `<div class="license-shelf">${licenseTile("perm")}${licenseTile("temp")}</div>`}
 <div class="tiles">${goods
   .filter((g) => category === "all" || (g.tag.startsWith("PC") ? "pc" : "games") === category)
   .map(passTile)
   .join("")}</div>`;
    paintCoupon();
    const grid = store.querySelector(".tiles");
    grid.classList.add("group-" + category);
    grid.append(help);
    packMotion.watch();
    window.licenseDecks?.sync();
  }
  const currentItem = () => {
    const key = location.hash.match(/^#\/pack\/([a-z0-9]+)$/)?.[1];
    const id = key === "perm" ? "permone" : key === "temp" ? "temp1" : key;
    return Object.hasOwn(products, id) ? products[id] : null;
  };
  const saturation = window.saturationPanel(art, t);
  // Keep the two licenses in one slot. The price and link use the selected period.
  const relatedPacks = {
    standard: ["plus", "graphics", "bass"],
    plus: ["ultra", "sens", "graphics"],
    ultra: ["graphics", "bass", "sens"],
    graphics: ["sens", "bass", "metro"],
    sens: ["graphics", "bass", "plus"],
    bass: ["sens", "graphics", "standard"],
    metro: ["graphics", "sens", "bass"],
  };
  function relatedCard(id) {
    const isPanel = id === "graphics";
    const item = products[isPanel ? access : id];
    const cost = offer(item.id);
    const previous = cost.code ? cost.regular : item.old ? money(item.old) : "";
    const term = isPanel
      ? (item.id === "lifetime" ? t("Навсегда", "Lifetime") : t("3 дня", "3 days"))
      : "";
    return `<a class="related-card" href="#/pack/${item.id}" style="--ink:${item.color}">
      ${art(item)}
      <h3>${item.name}</h3>
      <p>${t(item.ru, item.en)}</p>
      <div class="related-cost">
        <b>${cost.current}</b>${previous ? `<del>${previous}</del>` : ""}${term ? `<span>${term}</span>` : ""}
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 18 6M6 6h12v12"/></svg>
      </div>
    </a>`;
  }
  function recommendations(item) {
    const key = item.id === "lifetime" ? "graphics" : item.id;
    const picks = (relatedPacks[key] || []).filter((id) => id !== key && products[id]);
    if (!picks.length) return "";
    return `<section class="related-packs" aria-labelledby="relatedHeading">
      <h2 id="relatedHeading">${t("Тебе может <em>понравиться</em>", "You might <em>also like</em>")}</h2>
      <div class="related-grid">${picks.map(relatedCard).join("")}</div>
    </section>`;
  }
  function renderPage(g) {
    document.title = title(g.id, en()) + " • 96L3";
    const reviews = `<div data-product-reviews="${g.id}"></div>`;
    document.body.style.setProperty("--pack-hue", g.color);
    document.body.dataset.pack = g.id;
    const back = `<a class="back" data-up href="#services">← &nbsp;${t("Все услуги", "All services")}</a>`;
    if (g.featured) {
      selectLicense(g.id);
      page.innerHTML = `<div class="pack-tools">${back}</div>${licenseDetail(g)}${reviews}`;
    } else {
      renderPack(g, back, reviews);
    }
    window.renderProductReviews?.(page.querySelector("[data-product-reviews]"), g.id);
    window.licenseDecks?.sync();
    syncButtons();
    packMotion.watch();
  }
  function renderPack(g, back, reviews) {
    const alt = ["graphics", "lifetime"].includes(g.id);
    const options = alt
      ? ["graphics", "lifetime"]
      : g.tag.startsWith("PC")
        ? ["standard", "plus", "ultra"]
        : [];
    page.innerHTML = `<div class="pack-tools">${back}${g.tag.startsWith("PC") ? compareControl() : ""}</div>
 <section class="product" style="--ink:${g.color}">
 ${alt ? saturation.markup(g) : `<div class="stage"><div class="orbital" aria-hidden="true"></div>${art(g)}</div>`}
 <div class="details"><h1 tabindex="-1">${g.name}</h1><p>${t(g.ru, g.en)}</p>
 ${options.length ? '<div class="variants">' + options.map((id) => '<a href="#/pack/' + id + '" aria-current="' + (g.id === id ? "page" : "false") + '">' + (alt ? (id === "graphics" ? t("3 дня", "3 days") : t("Навсегда", "Lifetime")) : id.toUpperCase()) + "</a>").join("") + "</div>" : ""}
 <ul>${t(g.details, g.info)
   .split("|")
   .map((v) => "<li>" + v + "</li>")
   .join("")}</ul>
 ${g.id === "bass" ? '<a class="back" target="_blank" rel="noopener" href="https://www.tiktok.com/@bas1a1337/video/7654155367630310664">' + t("Послушать пример ↗︎", "Audio demo ↗︎") + "</a>" : ""}
 <div class="product-row">${amount(g)}${cta(g)}</div>
 <button class="outline" data-buy="${g.id}">${t("Купить сейчас", "Buy now")} →</button>
 </div></section>
 ${reviews}
 ${recommendations(g)}`;
    if (alt) saturation.bind(page.querySelector(".sat-panel"));
  }
  const notice = $("#bagNotice"),
    island = $("#island");
  const noMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let noticeTimer, settleNotice, restoreFocus;
  function settle() {
    clearTimeout(settleNotice);
    settleNotice = setTimeout(() => island.classList.remove("bag-motion"), 410);
  }
  function dismiss() {
    if (notice.hidden) return;
    clearTimeout(noticeTimer);
    const focusBack = notice.contains(document.activeElement);
    notice.hidden = true;
    island.classList.remove("bag-live");
    island.style.removeProperty("--item-color");
    settle();
    if (focusBack && restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true });
  }
  function notify(id, state) {
    clearTimeout(noticeTimer);
    const amount = offer(id);
    if (!notice.contains(document.activeElement)) restoreFocus = document.activeElement;
    const key = products[id];
    notice.querySelector(".added-copy").classList.toggle("wide", !!key.featured);
    island.style.setProperty("--item-color", key.color);
    notice.querySelector(".added-icon").innerHTML = key.featured
      ? licenseMark(key.id)
      : packArt(key);
    notice.querySelector("strong").textContent =
      state === "same"
        ? t("Уже в корзине", "Already in cart")
        : state === "swap"
          ? t("Вариант в корзине изменён", "Cart option updated")
          : t("Добавлено в корзину", "Added to cart");
    notice.querySelector(".added-copy span").textContent = title(id, en());
    notice
      .querySelector(".added-copy")
      .setAttribute(
        "aria-label",
        [notice.querySelector("strong").textContent, title(id, en()), amount.current, amount.code]
          .filter(Boolean)
          .join(" · "),
      );
    notice.querySelector(".added-sum b").textContent = amount.current;
    notice.querySelector(".added-sum small").hidden = !amount.code;
    const view = notice.querySelector("[data-view-cart]");
    view.setAttribute("aria-label", t("Открыть корзину", "Open cart"));
    view.querySelector("span").textContent = t("Открыть", "View cart");
    notice
      .querySelector(".added-close")
      .setAttribute("aria-label", t("Скрыть уведомление", "Dismiss notification"));
    island.classList.add("bag-motion", "bag-live");
    notice.hidden = false;
    if (!noMotion.matches && notice.animate) {
      notice.getAnimations().forEach((a) => a.cancel());
      notice.animate(
        [
          { opacity: 0, transform: "translateY(7px) scale(.98)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 255, easing: "cubic-bezier(.22,.75,.22,1)" },
      );
    }
    settle();
    noticeTimer = setTimeout(dismiss, 3350);
  }
  notice.addEventListener("focusin", () => clearTimeout(noticeTimer));
  notice.addEventListener("focusout", (e) => {
    if (!notice.contains(e.relatedTarget)) dismiss();
  });
  notice.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") clearTimeout(noticeTimer);
  });
  notice.addEventListener("pointerleave", () => {
    if (!notice.hidden && !notice.contains(document.activeElement)) {
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(dismiss, 1400);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") dismiss();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) dismiss();
  });
  function syncButtons() {
    $("#bagCount").textContent = ids.length;
    $("#bag").classList.toggle("filled", ids.length > 0);
    for (const button of document.querySelectorAll("button[data-add]")) {
      const id = button.dataset.add,
        inBag = ids.includes(id);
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
    if (currentItem()) renderPage(currentItem());
    window.packCompare?.updatePrices();
    if ($("#buyModal").classList.contains("open")) syncDirect();

    syncButtons();
    if (cart.open) drawCart();
  }
  let origin, returnTo;
  // Preserve the filter and scroll position when going back to the catalogue.
  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const link = e.target.closest('a[href^="#/pack/"]');
      if (!link || link.target === "_blank") return;
      const tile = link.closest(".tile, .license-tile");
      if (tile) origin = { box: packMotion.capture(tile), hash: link.hash };
      if (home.hidden || (!tile && !link.closest("#packCompare"))) return;
      returnTo = {
        scroll: scrollY,
        hash: location.hash,
        element: tile ? (link.classList.contains("license-art-link") ? tile.querySelector(".license-copy") : link) : store.querySelector("[data-compare]"),
        pack: tile?.dataset.pack,
        family: tile?.dataset.family,
        fromDetail: link.classList.contains("detail-link"),
      };
    },
    true,
  );
  function navigate(e) {
    packMotion.stop();
    packMotion.before?.();
    dismiss();
    const g = currentItem(),
      was = !page.hidden;
    const sameFamily = g?.featured && was && products[document.body.dataset.pack]?.family === g.family;
    if (cart.open) cart.close();
    if ($("#buyModal").classList.contains("open")) closeModal();
    page.hidden = !g;
    home.hidden = !!g;
    if (!g) {
      page.replaceChildren();
      window.licenseDecks?.sync();
      delete document.body.dataset.pack;
      document.body.style.removeProperty("--pack-hue");
      packMotion.watch();
    }
    if (g) {
      const arrow = sameFamily && document.activeElement?.dataset.turn;
      renderPage(g);
      if (!sameFamily) scrollTo({ top: 0, behavior: "instant" });
      if (e) {
        const selector = arrow ? `[data-turn="${arrow}"]` : sameFamily ? '.license-options [aria-current="page"]' : "h1";
        page.querySelector(selector)?.focus({ preventScroll:true });
      }
      if (!sameFamily) packMotion.open(g, origin?.hash === location.hash ? origin.box : null, was);
    } else {
      document.title = defaultTitle;
      if (was) {
        const pos = returnTo;
        const restore = pos && (location.hash === "#services" || location.hash === pos.hash);
        const anchor = location.hash.slice(1) || "top";
        requestAnimationFrame(() => {
          if (home.hidden) return;
          if (restore) {
            scrollTo({ top: pos.scroll, behavior: "instant" });
            const card = pos.family ? store.querySelector('[data-family="' + pos.family + '"]') : pos.pack ? store.querySelector('.tile[data-pack="' + pos.pack + '"]') : null;
            const source = pos.element?.isConnected
              ? pos.element
              : card
                ? card.querySelector(pos.fromDetail ? ".detail-link" : ".tile-info, .license-copy")
                : store.querySelector("[data-compare]");
            source?.focus({ preventScroll: true });
            packMotion.back?.(card);
          } else document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
        });
        returnTo = null;
      }
    }
    origin = null;
    if (location.hash === "#cart") openCart();
  }
  let pendingTier = null;
  const pcItems = () => ids.filter(tier);
  const tierBenefit = (id) => id === "plus"
    ? t("Добавятся настройка BIOS, процессора и видеокарты, проверка температур и стабильности.", "Adds BIOS, CPU and GPU tuning, temperature and stability checks.")
    : id === "ultra"
      ? t("Включает OPTI PLUS, распределение ядер и замеры FPS и 1% low.", "Includes OPTI PLUS, CPU core allocation and FPS and 1% low tests.")
      : t("Настройка Windows и игр без настройки BIOS.", "Windows and game setup without BIOS tuning.");
  const tierDifference = (from, to) => {
    const delta = lineValue(to, promo) - lineValue(from, promo);
    return (delta < 0 ? "−" : "+") + formatLines(Math.abs(delta));
  };
  function suggestTier() {
    const [current] = pcItems();
    const next = current && tiers[tiers.indexOf(current)+1];
    if (!next) return "";
    return `<aside class="tier-offer">
      <b>${t("Перейти на","Upgrade to")} ${products[next].name}?</b>
      <p>${tierBenefit(next)}</p>
      <button class="outline" type="button" data-upgrade="${next}">${t("Заменить","Replace")} ${products[current].name} · ${tierDifference(current,next)}</button>
    </aside>`;
  }
  function tierChoice() {
    const previous = pcItems();
    const legacy = previous.length > 1;
    const id = pendingTier?.id;
    const heading = legacy ? t("Оставь один пак","Choose one pack") : t("Заменить пак?","Switch packs?");
    const choices = [...new Set([...previous,id].filter(Boolean))].sort((a,b)=>tiers.indexOf(a)-tiers.indexOf(b));
    return `<div class="drawer-head"><h2 id="cartLabel">${heading}</h2><button class="close-x" data-close aria-label="${t("Закрыть","Close")}">×</button></div>
      <div class="tier-choice">
        <p>${t("Каждый старший пак уже включает младшие. Остальные товары в корзине сохранятся.",
          "Each higher tier includes the lower tiers. Your other items will stay in the cart.")}</p>
        ${choices.map(k=>`<div class="tier-offer"><b>${products[k].name} <span>${offer(k).current}</span></b><p>${tierBenefit(k)}</p>
          ${legacy ? `<button type="button" class="outline" data-keep="${k}">${t("Оставить", "Keep")} ${products[k].name}</button>` : ""}</div>`).join("")}
        ${legacy ? "" : `<button type="button" class="hot" data-keep="${id}">${t("Перейти на","Switch to")} ${products[id].name} · ${tierDifference(previous[0],id)}</button>
          <button type="button" class="soft" data-close>${t("Оставить","Keep")} ${products[previous[0]].name}</button>`}
      </div>`;
  }
  function setTier(id) {
    if (!tier(id) || !pcItems().length) return;
    const first = ids.findIndex(tier);
    ids = ids.filter(k=>!tier(k));
    ids.splice(first,0,id);
    mode = pendingTier?.buy && pendingTier.id === id ? "pay" : "cart";
    pendingTier = null;
    save();
    cart.scrollTop = 0;
    cart.querySelector(".close-x")?.focus({preventScroll:true});
  }
  function add(id, buy, button) {
    if (tier(id) && pcItems().some(k=>k!==id)) {
      pendingTier = {id,buy};
      openCart("change");
      return;
    }
    if (!Object.hasOwn(products, id)) return;
    const isGraphics = ["graphics", "lifetime"].includes(id);
    const previous = ids.findIndex((k) =>
      isGraphics
        ? ["graphics", "lifetime"].includes(k)
        : products[id].featured
          ? products[k].family === products[id].family
          : id === k,
    );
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
        updatePass(tile, id);
      }
    }
    if (products[id].featured) selectLicense(id);
    if (state !== "same") save(true);
    if (buy) openCart("pay");
    else {
      notify(id, state);
      if (state !== "same") packMotion.fly(products[id], button);
    }
  }
  const payLink = (id) =>
    "https://oplata.info/asp2/pay_wm.asp?id_d=" + products[id].link + "&lang=" + (en() ? "en-US" : "ru-RU");
  function openCart(next = "cart") {
    dismiss();
    mode = next;
    if (next !== "change") pendingTier = null;
    drawCart();
    if (!cart.open) cart.showModal();
    document.body.classList.add("bag-open");
    cart.scrollTop = 0;
  }
  cart.addEventListener("close", () => {
    pendingTier = null;
    mode = "cart";
    document.body.classList.remove("bag-open");
    if (currentItem()) renderPage(currentItem());
    if (location.hash === "#cart") history.replaceState(null, "", location.pathname + location.search);
  });
  cart.addEventListener("click", (e) => {
    if (e.target === cart && e.clientX < cart.getBoundingClientRect().left) cart.close();
  });
  function rows() {
    return ids
      .map(
        (k) =>
          `<div class="basket-line">${art(products[k])}<div><a href="#/pack/${k}">${title(k, en())}</a><span class="cart-price">${promo ? `<del>${money(products[k].price)}</del> ` : ""}<b>${offer(k).current}</b></span></div><button class="close-x" data-del="${k}" aria-label="${t("Удалить", "Remove")} ${title(k, en())}">×</button></div>`,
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
    const amount = (code) => ids.reduce((sum, id) => sum + lineValue(id, code), 0);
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
    if (pcItems().length > 1 || (pendingTier && mode === "change")) {
      $("#cartBody").innerHTML = tierChoice();
      return;
    }
    const head = mode === "cart" ? t("Корзина", "Cart") : t("Оформление", "Checkout");
    $("#cartBody").innerHTML =
      `<div class="drawer-head"><div><h2 id="cartLabel">${head}</h2></div><button class="close-x" data-close aria-label="${t("Закрыть", "Close")}">×</button></div>
 <div id="cartAlert" role="status"></div>
 ${
   !ids.length
     ? `<div class="empty">${art(products.standard)}<h3>${t("Здесь пока пусто", "Your cart is empty")}</h3>${promo ? coupon() : ""}<a href="#services" data-browse class="hot">${t("Выбрать пак", "Browse packs")} →</a></div>`
     : mode === "pay"
       ? checkout()
       : `<div class="basket">${rows()}</div>${suggestTier()}${coupon()}${totals()}
 <button class="hot wide" data-pay>${t("Оформить заказ", "Checkout")} →</button><button class="soft" data-close>${t("Продолжить покупки", "Keep shopping")}</button>`
 }`;
  }
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "coupon") return;
    e.preventDefault();
    if (e.target.elements.code.value.trim().toUpperCase() !== "WINTER") {
      $("#codeError").textContent = t("Проверь промокод", "Check your promo code");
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
    if ("closeNotice" in d) dismiss();
    if (d.plan && $("#buyModal").classList.contains("open")) syncDirect();
    if (
      b.matches(
        ".buy, [data-lang], [data-currency], #giftToggle, #currencyToggle, [data-tab], #mHelp, .island-menu, #island a",
      )
    )
      dismiss();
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
      store.querySelector('[data-tab="' + category + '"]').focus({ preventScroll: true });
    }
    if (d.turn) {
      const owner = b.closest(".license-tile, .license-detail");
      const options = [...owner.querySelectorAll(".license-options > *")];
      const current = options.findIndex(item => item.matches('[aria-current="page"],[aria-pressed="true"]'));
      options[(current + Number(d.turn) + options.length) % options.length].click();
      return;
    }
    if (d.option) {
      dismiss();
      const arrow = document.activeElement?.dataset.turn;
      selectLicense(d.option);
      syncButtons();
      const option = store.querySelector('[data-option="'+d.option+'"]');
      const target = arrow ? option.closest(".license-tile").querySelector(`[data-turn="${arrow}"]`) : option;
      target.focus({preventScroll:true});
    }
    if (d.period) {
      dismiss();
      access = d.period;
      const tile = b.closest(".tile");
      updatePass(tile, access);
      syncButtons();
      tile.querySelector('[data-period="' + access + '"]').focus({ preventScroll: true });
    }
    if ("compare" in d) {
      dismiss();
      window.packCompare.open(b, currentItem()?.id);
    }
    if (d.keep || d.upgrade) setTier(d.keep || d.upgrade);
    if (d.add) add(d.add, false, b);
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
    if (b.closest("#cartPanel") && b.getAttribute("href") === location.hash) cart.close();
    if (d.lang || d.currency) refresh();
  });
  document.addEventListener("96l3:rates", () => { dismiss(); refresh(); });
  window.addEventListener("hashchange", navigate);
  window.addEventListener("storage", (e) => {
    if (e.key !== storage && e.key !== null) return;
    dismiss();
    pendingTier = null;
    mode = "cart";
    cache = read(storage);
    ids = readable(cache.ids) ? cache.ids : [];
    syncLicenses();
    access = ids.includes("lifetime") ? "lifetime" : "graphics";
    promo = cache.promo === "WINTER" ? "WINTER" : "";
    refresh();
  });
  const discord = () =>
    `<a class="outline" href="${invite}" rel="noopener" target="_blank">${t("Открыть Discord", "Open Discord")} ↗︎</a>`;
  function payment(id, code) {
    const label = t("Оплатить", "Pay") + " ↗︎";
    const action = "https://oplata.info/asp2/pay.asp";
    if (!code) return `<a href="${payLink(id)}" target="_blank" rel="noopener" class="hot">${label}</a>`;
    return `<form class="payment" action="${action}" target="_blank" rel="noopener" method="post">
 <input type="hidden" name="id_d" value="${products[id].link}"><input type="hidden" name="lang" value="${en() ? "en-US" : "ru-RU"}">
 <input type="hidden" name="typecurr" value="${activeCurrency === "RUB" ? "RUB" : "USD"}">
 ${code ? '<input type="hidden" name="promocode" value="WINTER">' : ""}
 <button class="hot">${label}</button></form>`;
  }
  const advice = (code) =>
    `<p class="note">${t("Каждый товар оплачивается отдельно на Oplata.info.", "Pay for each item separately on Oplata.info.")} ${code ? t("Передаём WINTER. Проверь скидку 20% до оплаты. Если её нет, напиши в Discord.", "We send WINTER. Check for 20% off before paying. Contact Discord if missing.") : t("Проверь итог на странице оплаты.", "Check the final price on the payment page.")}</p>`;
  // The direct plan dialog normally has a plain link. A discounted order
  // needs the same POST with the promo code as the cart checkout.
  function syncDirect() {
    const id = activePurchase?.dataset.plan;
    const link = $("#funpayBtn");
    $("#directDeal")?.remove();
    $("#directPay")?.remove();
    link.hidden = false;
    if (!promo || !id) return;
    const item = offer(id);
    $("#checkoutIntro").insertAdjacentHTML(
      "afterend",
      `<div id="directDeal">
      <div><small class="offer-tag">${item.code} −20%</small><del>${item.regular}</del><b>${item.current}</b></div>
      <p>${t("Проверь скидку на странице оплаты.", "Check the discount before paying.")}</p>
    </div>`,
    );
    link.hidden = true;
    link.insertAdjacentHTML("afterend", `<div id="directPay">${payment(id, promo)}</div>`);
    $("#directPay button").className = "primary pill";
  }
  function checkout() {
    const items = ids
      .map(
        (id) =>
          `<div class="payout"><div>${title(id, en())}<small>${offer(id).current}</small></div>${payment(id, promo)}</div>`,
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
