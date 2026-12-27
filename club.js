// The public counter is anonymous. Order history is fetched only inside the account dialog.
(() => {
  const island = document.getElementById("island");
  const logo = island?.querySelector(".logo");
  const bag = document.getElementById("bag");
  if (!logo || !bag) return;
  const english = () => document.documentElement.lang === "en";
  const t = (ru, en) => english() ? en : ru;
  const locale = () => t("ru-RU", "en-US");
  const invite = "https://discord.gg/96l3pub";

  function element(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    for (const child of children) {
      if (child != null) node.append(child);
    }
    return node;
  }
  function button(cls, label, action) {
    const node = element("button", cls, label);
    node.type = "button";
    if (action) node.addEventListener("click", action);
    return node;
  }
  const paths = {
    account: "M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
    close: "M6 6 18 18 M6 18 18 6",
    arrow: "M6 18 18 6 M6 6h12v12",
    chevron: "m6 9 6 6 6-6",
    refresh: "M20 4v6h-6 M20 10a8.3 8.3 0 1 0-.8 6",
    copy: "M9 9h12v12H9z M15 5V3H3v12h2",
    back: "M4 10h10a6 6 0 0 1 0 12h-2 M9 5l-5 5 5 5",
    gem: "M2 9l5-6h10l5 6-10 12L2 9Zm0 0h20M12 3 8 9l4 12 4-12-4-6",
    gift: "M3 8h18v4H3z M5 12v9h14v-9 M12 8v13 M12 8C12 2 5 1 5 5c0 3 4 3 7 3s7 0 7-3c0-4-7-3-7 3Z",
  };
  function icon(key) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[key]);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("club-icon");
    svg.append(path);
    return svg;
  }
  function link(label, url, cls = "club-link") {
    const node = element("a", cls, label, icon("arrow"));
    node.href = url;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }
  function thread(url) {
    return typeof url === "string" && /^https:\/\/discord\.com\/channels\/\d{17,20}\/\d{17,20}$/.test(url);
  }
  const note = (text) => {
    const node = element("p", "club-note", text);
    node.setAttribute("role", "status");
    return node;
  };
  async function api(endpoint, payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), endpoint === "status" ? 8000 : 24000);
    const options = {
      credentials: endpoint === "status" ? "omit" : "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: { "X-96L3": "1" },
      signal: controller.signal,
    };
    if (payload) {
      options.method = "POST";
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(payload);
    }
    try {
      const response = await fetch("/api/club/" + endpoint, options);
      if (!response.ok) throw Object.assign(new Error(), { status: response.status });
      return await response.json();
    } finally { clearTimeout(timeout); }
  }
  const problem = (e) => e.status === 429
    ? t("Слишком много попыток. Попробуй чуть позже.", "Too many attempts. Please try again later.")
    : t("Нет связи с ботом. Попробуй ещё раз.", "Couldn’t reach the bot. Please try again.");

  // Keep the indicator under the wordmark even as the navigation contracts.
  const brand = element("div", "club-brand");
  const statusLabel = element("span");
  const indicator = button("club-indicator", statusLabel, () => toggleStatus(pop.hidden));
  indicator.append(icon("chevron"));
  const pop = element("div", "club-pop");
  const statusDetails = element("div");
  const contact = link("", invite);
  pop.append(statusDetails, contact);
  pop.hidden = true;
  pop.id = "clubStatus";
  indicator.setAttribute("aria-expanded", "false");
  indicator.setAttribute("aria-controls", pop.id);
  logo.before(brand);
  brand.append(logo, indicator, pop);
  let discordOnline = null, checking = false, checkedAt = 0;
  function renderStatus() {
    const title = t("Статус магазина", "Store status");
    const number = discordOnline == null ? "—" : discordOnline.toLocaleString(locale());
    const active = discordOnline > 0;
    const online = t("Онлайн в Discord", "Online on Discord");
    indicator.classList.toggle("is-online", active);
    statusLabel.textContent = number + t(" онлайн", " online");
    indicator.title = online + " · " + number;
    indicator.setAttribute("aria-label", indicator.title + ". " + title);
    if (pop.hidden) return;
    statusDetails.replaceChildren(
      element("strong", "club-pop-title", title),
      element("dl", active ? "club-online is-online" : "club-online",
        element("dt", "", online), element("dd", "", number))
    );
  }
  function toggleStatus(open) {
    pop.hidden = !open;
    indicator.setAttribute("aria-expanded", String(open));
    if (open) { renderStatus(); checkStatus(); }
  }
  async function checkStatus() {
    if (document.hidden || checking || Date.now() - checkedAt < (discordOnline == null ? 10000 : 55000)) return;
    checking = true;
    checkedAt = Date.now();
    try {
      const count = (await api("status"))?.discordOnline;
      discordOnline = Number.isSafeInteger(count) && count >= 0 ? count : null;
    } catch { discordOnline = null; }
    finally { checking = false; renderStatus(); }
  }
  for (const event of ["pointerdown", "focusin"]) {
    document.addEventListener(event, (e) => {
      if (!pop.hidden && !indicator.contains(e.target) && !pop.contains(e.target)) toggleStatus(false);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!pop.hidden && e.key === "Escape") { toggleStatus(false); indicator.focus(); }
  });
  setInterval(checkStatus, 60000);
  document.addEventListener("visibilitychange", checkStatus);

  const trigger = button("club-trigger", icon("account"), openAccount);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", "clubAccount");
  bag.before(trigger);
  const dialog = element("dialog");
  dialog.id = "clubAccount";
  const heading = element("h2");
  heading.id = "clubHeading";
  dialog.setAttribute("aria-labelledby", heading.id);
  const close = button("club-close", icon("close"), () => dialog.close());
  const content = element("div", "club-body");
  dialog.append(element("div", "club-shell", element("div", "club-top", heading, close), content));
  document.body.append(dialog);
  function translate() {
    const title = t("Личный кабинет", "My account");
    heading.textContent = title;
    contact.replaceChildren(t("Спросить в Discord", "Ask on Discord"), icon("arrow"));
    trigger.setAttribute("aria-label", title);
    trigger.title = title;
    close.setAttribute("aria-label", t("Закрыть", "Close"));
    renderStatus();
  }
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // Do not write login codes, orders or names to browser storage. Discard a late
  // response if its dialog was closed or the customer changed views.
  let generation = 0;
  function active(id) { return id === generation && dialog.open; }
  function view(...children) {
    content.replaceChildren(...children);
    content.scrollTop = 0;
    return ++generation;
  }
  // Keep the cart drawer underneath the login dialog. The cart command and
  // the login code are distinct, and neither is written to client storage.
  let cartLogin = null;
  const notifyAuth = (signedIn) => window.dispatchEvent(new CustomEvent("96l3:club-change", { detail: { signedIn } }));
  const signedOut = () => Object.assign(new Error("Login required"), { status: 401 });
  function loginForCart() {
    if (cartLogin || dialog.open || !document.getElementById("cartPanel")?.open)
      return Promise.reject(signedOut());
    toggleStatus(false);
    dialog.showModal();
    return new Promise((resolve, reject) => {
      cartLogin = { resolve, reject };
      signIn();
    });
  }
  window.ClubCart = Object.freeze({
    async benefit() {
      try { return await api("benefit"); }
      catch (error) {
        if (error.status === 401) return null;
        throw error;
      }
    },
    async issue({ ids, promo }) {
      const payload = { ids: [...ids], promo: promo || "" };
      try { return await api("cart", payload); }
      catch (error) {
        if (error.status !== 401) throw error;
        await loginForCart();
        if (!document.getElementById("cartPanel")?.open) throw signedOut();
        return api("cart", payload);
      }
    },
  });
  function copyCode(code) {
    const text = element("code", "", code);
    const copy = button("club-copy", text, async () => {
      try {
        await navigator.clipboard.writeText(code);
        text.textContent = t("Скопировано", "Copied");
        setTimeout(() => { text.textContent = code; }, 1350);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(text);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });
    copy.append(icon("copy"));
    copy.setAttribute("aria-label", t("Скопировать ", "Copy ") + code);
    copy.title = copy.getAttribute("aria-label");
    return copy;
  }
  function signIn(message = "") {
    const art = element("div", "club-login");
    const badge = element("img");
    badge.src = "assets/discord.svg";
    badge.alt = "";
    art.append(badge, element("h3", "", t("Вход через Discord", "Sign in with Discord")),
      element("p", "", cartLogin
        ? t("Войди с того же аккаунта, где откроешь корзину. После входа вернём тебя к заказу.",
            "Sign in with the Discord account you’ll use for this cart. You’ll return to checkout automatically.")
        : t("96L3 CLUB · Скидка от 3% за $10 покупок до 15% за $200. Здесь же твои заказы и бонусы.",
            "96L3 CLUB · Earn 3% off at $10 spent and up to 15% at $200. View orders and perks here.")));
    const command = copyCode("/кабинет");
    const steps = element("div", "club-steps",
      element("p", "", t("На сервере 96L3 введи команду ", "In the 96L3 server, run "), command),
      element("p", "", t("Вставь код из личного ответа бота. Он действует 2 минуты.", "Paste the code from the bot’s private reply. It expires in 2 minutes."))
    );
    const input = element("input", "club-code");
    input.id = "clubCode";
    input.placeholder = "XXXX-XXXX-XXXX-XXXX";
    input.autocomplete = "one-time-code";
    input.spellcheck = false;
    input.maxLength = 32;
    input.setAttribute("autocapitalize", "characters");
    const label = element("label", "", t("Одноразовый код", "One-time code"));
    label.htmlFor = input.id;
    const error = note(message);
    error.id = "clubCodeFeedback";
    input.setAttribute("aria-describedby", error.id);
    const submit = button("club-primary", t("Войти", "Sign in"));
    submit.type = "submit";
    const form = element("form", "club-form", label, input, error, submit);
    const id = view(art, steps, link(t("Открыть Discord", "Open Discord"), invite, "club-secondary"), form);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const code = input.value.trim().replace(/[\s-]/g, "").toUpperCase();
      if (!/^[A-Z0-9]{16}$/.test(code)) {
        error.textContent = t("Введи все 16 символов кода.", "Enter all 16 characters of your code.");
        input.focus();
        return;
      }
      error.textContent = "";
      input.readOnly = submit.disabled = true;
      submit.textContent = t("Проверяем код…", "Checking code…");
      try {
        await api("login", { code });
        if (!active(id)) return;
        notifyAuth(true);
        if (cartLogin) {
          const waiting = cartLogin;
          cartLogin = null;
          dialog.close();
          waiting.resolve();
        } else loadAccount();
      } catch (e) {
        if (!active(id)) return;
        input.readOnly = submit.disabled = false;
        submit.textContent = t("Войти", "Sign in");
        error.textContent = [400, 401].includes(e.status)
          ? t("Код неверный или истёк. Получи новый через /кабинет.", "Invalid or expired code. Run /кабинет to get a new one.")
          : problem(e);
        input.focus();
        input.select();
      }
    });
  }
  const usd = (cents) => "$" + (cents / 100).toFixed(2);
  function clubCard(club) {
    const {spent,level,levels,percent,grantedLevel} = club;
    const current = levels.find(item => item.name === level);
    const gifted = current && current.name === grantedLevel && spent < current.threshold;
    // A grant raises the tier, but only real orders contribute to the next threshold.
    const next = levels.find(item => item.threshold > Math.max(spent, current?.threshold ?? 0));
    const card = element("section", "club-pass");
    card.dataset.tier = current?.name || "Member";
    card.setAttribute("aria-label", "96L3 CLUB");
    const mark = element("div", "club-pass-brand", "96L3", element("span", "", "."), element("small", "", "CLUB"));
    const crest = element("div", "club-crest", icon("gem"));
    const rate = element("div", "club-rate", percent ? "−" + percent + "%" : "0%");
    const title = element("h3", gifted ? "club-gift-tier" : "", level || t("Участник", "Member"));
    if (gifted) title.append(element("span", "club-gift", icon("gift"), t("В подарок", "Gifted")));
    const identity = element("div", "club-line", title, rate);
    const bar = element("progress", "club-progress");
    bar.max = next ? next.threshold : spent || 1;
    bar.value = next ? spent : bar.max;
    bar.setAttribute("aria-label", next ? t("Прогресс до ", "Progress to ") + next.name : t("Максимальный уровень", "Highest tier"));
    const remaining = next ? t("До " + next.name + " ещё ", "To " + next.name + " · ") + usd(next.threshold - spent)
      : t("Высший уровень", "Highest tier");
    const info = element("div", "club-line club-pass-info",
      element("span", "", t("Покупки · ", "Spent · ") + usd(spent)), element("span", "", remaining));
    card.append(element("div", "club-line", mark, crest), identity, bar, info);
    if (percent > (current?.percent || 0))
      card.append(element("p", "club-personal", t("Действует более высокая персональная скидка.", "Your higher personal rate applies.")));
    const details = element("details", "club-rules");
    const list = element("ul");
    for (const tier of levels) {
      list.append(element("li", tier.name === level ? "selected" : "",
        element("span", "", tier.name), element("span", "", t("от ", "from ") + usd(tier.threshold)),
        element("b", "", "−" + tier.percent + "%")));
    }
    details.append(element("summary", "", t("Уровни и скидки", "Tiers and discounts")), list,
      element("p", "", t("Считаем подтверждённые заказы в Discord после скидок. При переходе на новый уровень бот меняет роль на сервере.",
        "Confirmed Discord orders count after discounts. The bot updates your server role when your tier changes.")),
      ...(gifted ? [element("p", "", t("Подаренный уровень даёт скидку сразу. Сумма покупок остаётся прежней.",
        "Your gifted tier unlocks its discount immediately. Your spending total stays the same."))] : []),
      element("p", "", t("При оформлении в Discord бот выбирает наибольшую скидку из доступных. Скидки не складываются. Если в счёте другая сумма, уточни её у сотрудника до оплаты.",
        "The best available discount applies at Discord checkout. Discounts don’t stack. If the invoice differs, check with staff before paying.")));
    return element("div", "club-loyalty", card, details);
  }
  const complete = (order) => ["done", "reviewed"].includes(order.state);
  function repeatOrder(order, region, id) {
    const repeat = region.previousElementSibling;
    repeat.hidden = true;
    const result = note("");
    const cancel = button("club-secondary", t("Отмена", "Cancel"), () => {
      region.hidden = true;
      repeat.hidden = false;
      repeat.focus();
    });
    const send = button("club-primary", t("Отправить", "Send"), async () => {
      send.disabled = cancel.disabled = true;
      result.textContent = t("Отправляем…", "Sending…");
      try {
        const data = await api("repeat", { id: order.id });
        if (!active(id)) return;
        if (!thread(data.url)) throw new Error();
        const goto = link(t("Открыть запрос в Discord", "View request in Discord"), data.url);
        region.replaceChildren(element("p", "", t("Запрос на настройку", "Setup request")), goto);
        goto.focus();
      } catch (e) {
        if (!active(id)) return;
        if (e.status === 401) return signIn(t("Сессия истекла. Войди снова.", "Session expired. Sign in again."));
        send.disabled = cancel.disabled = false;
        result.textContent = [400, 403, 404, 409].includes(e.status)
          ? t("Запрос недоступен. Напиши нам в Discord.", "Unavailable. Please contact us on Discord.")
          : problem(e);
      }
    });
    region.replaceChildren(
      element("p", "", t("Отправить в Discord запрос на повторную настройку? Специалист уточнит условия. Оплаты сейчас не будет.",
        "Send a repeat setup request in Discord? A specialist will confirm the terms. You won’t be charged now.")),
      element("div", "club-pair", cancel, send), result);
    region.hidden = false;
    cancel.focus();
  }
  function orderCard(order, id) {
    const labels = {
      wait: ["Ждёт оплаты", "Awaiting payment"], check: ["Проверка оплаты", "Verifying payment"],
      paid: ["Оплачен", "Paid"], taken: ["Принят", "Accepted"], work: ["В работе", "In progress"],
      done: ["Выполнен", "Completed"], reviewed: ["Отзыв оставлен", "Reviewed"], cancel: ["Закрыт", "Closed"],
    };
    const state = Object.hasOwn(labels, order.state) ? t(...labels[order.state]) : t("Заказ", "Order");
    const title = element("b");
    title.textContent = order.label || order.pack;
    const line = element("div", "club-line", title);
    if (Number.isSafeInteger(order.cents)) line.append(element("b", "", usd(order.cents)));
    const meta = element("div", "club-meta",
      element("span", complete(order) ? "club-done" : "", state),
      element("span", "", new Date(order.createdAt).toLocaleDateString(locale(), { dateStyle: "medium" }))
    );
    if (order.discount > 0) meta.append(element("span", "", "−" + order.discount + "%"));
    const actions = element("div", "club-links");
    if (thread(order.url)) actions.append(link(t("Ветка заказа", "Order thread"), order.url));
    const card = element("div", "club-order", line, meta, actions);
    if (complete(order)) {
      const repeat = button("club-link", t("Повторная настройка", "Repeat setup"));
      repeat.prepend(icon("back"));
      const panel = element("div", "club-confirm");
      panel.hidden = true;
      repeat.addEventListener("click", () => repeatOrder(order, panel, id));
      card.append(repeat, panel);
    }
    return card;
  }
  function profile(data) {
    const { orders, benefits } = data;
    const done = orders.filter(complete);
    const pending = orders.filter(o => !complete(o) && o.state !== "cancel");
    const history = orders.filter(o => complete(o) || o.state === "cancel");
    const known = done.filter(o => Number.isSafeInteger(o.cents) && Number.isSafeInteger(o.savedCents));
    const saved = known.reduce((n, o) => n + o.savedCents, 0);
    const incomplete = data.partial || known.length !== done.length;
    const name = element("h3");
    name.textContent = data.name;
    const logout = button("club-link", t("Выйти", "Sign out"), async () => {
      const request = view(note(t("Выходим…", "Signing out…")));
      try {
        await api("logout", {});
        notifyAuth(false);
        if (active(request)) signIn();
      } catch (e) {
        if (!active(request)) return;
        if (e.status === 401) return signIn();
        view(note(t("Не удалось выйти. Сессия может быть активна.", "Sign-out failed. Your session may still be active.")), logout);
      }
    });
    const summary = element("div", "club-summary", element("div", "club-line", name, logout),
      element("div", "club-stats",
        element("div", "", t("Выполнено", "Completed"), element("strong", "",
          data.partial ? (done.length ? done.length + "+" : "—") : String(done.length))),
        element("div", "", t("Экономия", "Savings"), element("strong", "",
          incomplete ? (saved ? "≥ " + usd(saved) : "—") : usd(saved)))
      )
    );
    const refresh = button("club-link", t("Обновить", "Refresh"), loadAccount);
    refresh.prepend(icon("refresh"));
    if (Array.isArray(data.club?.levels) && data.club.levels.length && Number.isSafeInteger(data.club.spent)) {
      summary.classList.add("with-pass");
      summary.insertBefore(clubCard(data.club),summary.lastElementChild);
    }
    const id = view(summary);
    if (benefits?.promo || benefits?.bonus) {
      const extras = element("div", "club-benefits");
      if (benefits.promo) extras.append(element("div", "club-line",
        element("b", "", t("Скидка в Discord", "Discord discount") + (benefits.percent ? " −" + benefits.percent + "%" : "")),
        copyCode(benefits.promo)));
      if (benefits.promo) extras.append(element("p", "", t("Бот учитывает твою скидку автоматически. Перед оплатой проверь сумму в счёте.", "The bot applies your discount automatically. Check the invoice total before paying.")));
      if (benefits.bonus) {
        const bonus = element("p");
        bonus.textContent = benefits.bonus;
        extras.append(element("b", "", t("Бонус", "Perk")), bonus);
      }
      content.append(extras);
    }
    content.append(element("div", "club-line", element("h3", "", t("Заказы", "Orders")), refresh));
    if (data.partial) content.append(note(t("Видна только часть истории. Обнови список чуть позже.", "Some orders may be missing. Refresh again later.")));
    if (!orders.length) {
      if (!data.partial) content.append(element("p", "club-dim", t("Здесь появятся твои заказы из Discord.", "Your Discord orders will appear here.")));
      return;
    }
    const list = element("div", "club-orders");
    const current = button("", t("Активные", "Active") + " · " + pending.length, () => show(false));
    const past = button("", t("История", "History") + " · " + history.length, () => show(true));
    function show(old) {
      past.setAttribute("aria-pressed", String(old));
      current.setAttribute("aria-pressed", String(!old));
      list.replaceChildren();
      const rows = old ? history : pending;
      if (!rows.length) list.append(element("p", "club-dim", old
        ? t("История пока пуста.", "No past orders.") : t("Активных заказов нет.", "No active orders.")));
      for (const row of rows) list.append(orderCard(row, id));
    }
    content.append(element("div", "club-switch", current, past), list);
    show(!pending.length);
  }
  async function loadAccount() {
    const id = view(note(t("Загружаем кабинет…", "Loading your account…")));
    try {
      const data = await api("me");
      if (!Array.isArray(data.orders) || typeof data.name !== "string") throw new Error();
      if (active(id)) profile(data);
    } catch (e) {
      if (!active(id)) return;
      if (e.status === 401) return signIn();
      view(note(problem(e)), button("club-secondary", t("Повторить", "Try again"), loadAccount), link("Discord", invite));
    }
  }
  function openAccount() {
    if (dialog.open) return;
    toggleStatus(false);
    dialog.showModal();
    loadAccount();
  }
  let backdrop = false;
  dialog.addEventListener("pointerdown", (e) => { backdrop = e.target === dialog; });
  dialog.addEventListener("click", (e) => { if (backdrop && e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    if (cartLogin) {
      cartLogin.reject(signedOut());
      cartLogin = null;
    }
    view();
    if (location.hash === "#account") history.replaceState(history.state, "", location.pathname + location.search);
  });
  window.addEventListener("hashchange", () => {
    toggleStatus(false);
    if (location.hash === "#account") openAccount();
    else if (dialog.open) dialog.close();
  });
  window.addEventListener("pagehide", () => {
    if (dialog.open) { view(); dialog.close(); }
  });
  translate();
  checkStatus();
  if (location.hash === "#account") openAccount();
})();
