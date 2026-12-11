(() => {
  "use strict";
  const q = (s) => document.querySelector(s),
    t = (ru, en) => (document.documentElement.lang === "en" ? en : ru);
  const art = q("#permFeature"),
    grid = q("#reviewGrid"),
    controls = q("#reviewControls"),
    layout = q("#reviewLayout");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const legacy = Array.from(grid.children);
  legacy.forEach(
    (c) =>
      (c.dataset.kind = c
        .querySelector(".review-head small")
        .textContent.includes("SENS")
        ? "sens"
        : "pc"),
  );
  // Transcribed from the supplied Discord messages. Keep ranges as written.
  const quotes = [
    [
      "09.12",
      "smurf",
      "Perm Woofer",
      "спуфер топ советую спуфнулся в расте все работает",
    ],
    ["07.12", "rtbooo", "Perm Woofer", "оооочень хороший спуууфер"],
    [
      "06.12",
      "!ne sotkaa",
      "Opti Pack PLUS",
      "оч круто мне все нравится!!!",
      "200 → 250",
      "Ryzen 7 9800X3D · RTX 4060 · 32 GB",
    ],
    [
      "06.12",
      "felowel",
      "Perm Woofer",
      "спуфнулся,играю без проблем всем советую",
    ],
    [
      "05.12",
      "gapik",
      "Perm Woofer",
      "спасибо пацикам разбанило в робранчике играю и наслаждаюсь",
    ],
    [
      "04.12",
      "!FiNDeR~",
      "Ultra Pack",
      "став стабільний фпс, адміни секс!",
      "100–170",
      "Ryzen 5 5600X · RTX 3060 12 GB · 32 GB",
    ],
    [
      "02.12",
      "UZI THE PVP ENJOYER",
      "Opti Pack PLUS",
      "This guy is the goat never had this good fps in my life!!",
      "100 → 161",
      "Ryzen 7 5800X · RTX 2060 Super · 16 GB DDR4",
    ],
    [
      "02.12",
      null,
      "Opti Pack PLUS",
      "намного плавнее стало",
      "80–90 → 105–115",
      "Ryzen 5 5600 · GTX 1650 · 16 GB",
    ],
    [
      "02.12",
      "ded.ram",
      "Opti Pack PLUS",
      "опти топ всем советую подняло фпс хорошо но главное фризы пропали",
      "80–120 → 135–155",
      "i5-12400F · RTX 4060 · 32 GB",
    ],
    [
      "28.11",
      "gui:(swas",
      "Optimization Pack",
      "Советую",
      "140–150 → 180–200",
      "i5-14600KF · RTX 4070 Super · 32 GB",
    ],
    ["25.11", null, "Opti Pack PLUS", "советую", "60–70 → 100", null],
    [
      "25.11",
      "Памперс",
      "Opti Pack PLUS",
      "Все очень быстро сделали, разница видна сразу",
      "180 → 210",
      "i5-14400F · RTX 5060 · 32 GB",
    ],
    [
      "22.11",
      "#suicide2rue",
      "Optimization Pack",
      "имба все плавно на высоких рор норм фпс терь",
      "45–70 → 70",
      "Ryzen 5 3600 · GTX 1070 Ti · 16 GB",
    ],
    [
      "21.11",
      "Neri0y",
      "Optimization Pack",
      "Всё супер фпс стало больше и картинка плавнее",
      "40–90",
      "i5-13400F · RTX 5060 Ti · 32 GB",
    ],
  ];
  function el(tag, cls, txt) {
    const item = document.createElement(tag);
    item.className = cls;
    if (txt != null) item.textContent = txt;
    return item;
  }
  const recent = quotes.map(([date, name, pack, quote, fps, hardware]) => {
    const card = el("article", "review-card screenshot-review");
    card.dataset.kind = fps ? "pc" : "perm";
    const top = el("div", "review-head"),
      who = el("div", "");
    const nick = el(
      "b",
      name ? "" : "anonymous",
      name ? "@" + name : "Клиент 96L3",
    );
    who.append(nick, el("small", "", pack.toUpperCase()));
    const day = el("time", "", date + ".2026");
    day.dateTime = "2026-" + date.split(".").reverse().join("-");
    top.append(
      el(
        "span",
        "review-avatar",
        name ? name.replace(/^[!#]/, "")[0].toUpperCase() : "96",
      ),
      who,
      day,
    );
    card.append(top);
    if (fps) {
      const result = el("div", "review-result");
      result.append(el("strong", "", fps + " FPS"));
      if (hardware) result.append(el("span", "", hardware));
      if (date === "22.11")
        result.append(
          el("span", "steady", "После настройки — стабильно 70 FPS"),
        );
      card.append(result);
    }
    card.append(el("p", "quote", "«" + quote + "»"));
    return card;
  });
  const pool = [...recent, ...legacy];
  const decks = [];
  function carousel(host, selector, delay) {
    const items = Array.from(host.querySelectorAll(selector)),
      nav = host.querySelector(".deck-nav");
    let active = 0,
      paused = reduced.matches,
      timer,
      visible = false;
    const prev = el("button", "", "←"),
      next = el("button", "", "→"),
      pause = el("button", ""),
      counter = el("span", "sequence");
    nav.append(prev, counter, next, pause);
    const schedule = () => {
      clearTimeout(timer);
      if (!paused && visible && !document.hidden)
        timer = setTimeout(() => move(1), delay);
    };
    function labels() {
      prev.setAttribute("aria-label", t("Назад", "Previous"));
      next.setAttribute("aria-label", t("Вперёд", "Next"));
      pause.setAttribute(
        "aria-label",
        paused ? t("Продолжить", "Play") : t("Пауза", "Pause"),
      );
      pause.textContent = paused ? "▶" : "Ⅱ";
      host.classList.toggle("is-paused", paused);
      nav.setAttribute(
        "aria-label",
        host === art
          ? t("Карточки вариантов", "Option cards")
          : t("Отзывы о Perm Spoofer", "Perm Spoofer reviews"),
      );
    }
    function move(step, manual = false) {
      active = (active + step + items.length) % items.length;
      items.forEach((item, i) => {
        const rank = (i - active + items.length) % items.length;
        item.dataset.rank = rank;
        if (host !== art) item.setAttribute("aria-hidden", String(rank !== 0));
      });
      counter.textContent =
        String(active + 1).padStart(2, "0") +
        " / " +
        String(items.length).padStart(2, "0");
      if (manual) paused = true;
      labels();
      schedule();
    }
    prev.onclick = () => move(-1, true);
    next.onclick = () => move(1, true);
    pause.onclick = () => {
      paused = !paused;
      labels();
      schedule();
    };
    const area = host.querySelector(".quote-stack,.pass-stack");
    let start;
    area.addEventListener("pointerdown", (e) => {
      start = e.clientX;
      if (e.pointerType !== "mouse") area.setPointerCapture(e.pointerId);
    });
    area.addEventListener("pointerup", (e) => {
      if (Math.abs(e.clientX - start) > 34)
        move(e.clientX < start ? 1 : -1, true);
      start = undefined;
    });
    area.addEventListener("pointercancel", () => (start = undefined));
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { threshold: 0.2 },
    ).observe(host);
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", () => {
      paused = reduced.matches;
      labels();
      schedule();
    });
    move(0);
    decks.push(labels);
  }
  carousel(art, ".pass", 4200);
  // Each review remains a single DOM element in both the carousel and the list.
  const region = q("#reviews"),
    viewport = q(".review-viewport"),
    nav = q(".review-nav");
  const kinds = [
    ["all", "Все", "All"],
    ["pc", "Оптимизация", "PC tuning"],
    ["perm", "Perm Spoofer", "Perm Spoofer"],
    ["sens", "Sens Pack", "Sens Pack"],
  ];
  let selected = "all",
    list = false,
    index = 2,
    poolView = pool,
    stopped = reduced.matches;
  let visible = false,
    timer,
    drag,
    ignoreClick = false;
  const prev = el("button", "turn", "←"),
    next = el("button", "turn", "→"),
    play = el("button", "playback"),
    count = el("span", "review-count");
  const progress = el("div", "review-steps");
  nav.append(prev, count, progress, next, play);
  const number = (n) => String(n).padStart(2, "0");
  for (const card of pool) {
    const type = card.dataset.kind;
    const label = card
      .querySelector(".review-head small")
      .textContent.toLowerCase();
    const key =
      type === "perm"
        ? "perm"
        : type === "sens"
          ? "sens"
          : label.includes("ultra")
            ? "ultra"
            : label.includes("plus")
              ? "plus"
              : "standard";
    const ink = key === "perm" ? "#65d8ff" : window.SHOP.products[key].color;
    card.style.setProperty("--review-ink", ink);
    const icon = el("div", "review-emblem");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML =
      key === "perm"
        ? '<img src="assets/n96_blue_flame.png" alt="">'
        : window.packArt(window.SHOP.products[key]);
    card.append(icon);
    const result = card.querySelector(".review-result");
    if (result) {
      const metric = result.querySelector("strong");
      const [before, after] = metric.textContent
        .replace(/ FPS$/, "")
        .split(" → ");
      if (after)
        metric.replaceChildren(
          el("span", "initial", before),
          el("i", "flow", "→"),
          el("b", "final", after),
          el("small", "metric-unit", "FPS"),
        );
      card.append(result);
    }
    const p = card.querySelector("p");
    if (p) p.classList.add("quote");
  }
  function scheduleReviews() {
    clearTimeout(timer);
    if (
      visible &&
      !list &&
      poolView.length > 1 &&
      !document.hidden &&
      !stopped &&
      !drag
    ) {
      timer = setTimeout(() => shift(1, false), 7000);
    }
  }
  function syncPlay() {
    play.textContent = stopped ? "▶" : "Ⅱ";
    play.setAttribute(
      "aria-label",
      stopped
        ? t("Продолжить показ отзывов", "Resume reviews")
        : t("Приостановить показ отзывов", "Pause reviews"),
    );
    count.setAttribute("aria-live", stopped ? "polite" : "off");
    scheduleReviews();
  }
  function positions() {
    const n = poolView.length;
    poolView.forEach((card, i) => {
      let k = (i - index + n) % n;
      if (k > n / 2) k -= n;
      card.dataset.slot = list ? "0" : String(Math.max(-2, Math.min(2, k)));
      card.setAttribute("aria-hidden", String(!list && k !== 0));
    });
    count.textContent = number(index + 1) + " / " + number(n);
    Array.from(progress.children).forEach((b, i) =>
      b.setAttribute("aria-current", String(i === index)),
    );
    nav.hidden = list || n < 2;
    viewport.tabIndex = nav.hidden ? -1 : 0;
    syncPlay();
  }
  function shift(delta, manual = true) {
    if (list || poolView.length < 2) return;
    if (manual) stopped = true;
    index = (index + delta + poolView.length) % poolView.length;
    positions();
  }
  function render() {
    poolView = pool.filter(
      (c) => selected === "all" || c.dataset.kind === selected,
    );
    region.classList.toggle("browse", list);
    grid.replaceChildren(...poolView);
    controls.replaceChildren();
    for (const [key, ru, en] of kinds) {
      const button = el("button", "", t(ru, en));
      button.dataset.review = key;
      button.setAttribute("aria-pressed", String(key === selected));
      button.append(
        el(
          "span",
          "",
          pool.filter((c) => key === "all" || c.dataset.kind === key).length,
        ),
      );
      button.onclick = () => {
        selected = key;
        index = key === "all" ? 2 : 0;
        render();
        controls
          .querySelector("[aria-pressed=true]")
          .focus({ preventScroll: true });
      };
      controls.append(button);
    }
    layout.setAttribute("aria-pressed", String(list));
    layout.textContent = list
      ? t("Карусель", "Carousel")
      : t("Списком", "List view");
    layout.disabled = poolView.length === 1;
    prev.setAttribute("aria-label", t("Предыдущий отзыв", "Previous review"));
    next.setAttribute("aria-label", t("Следующий отзыв", "Next review"));
    for (const item of recent) {
      const nick = item.querySelector(".anonymous"),
        steady = item.querySelector(".steady");
      if (nick) nick.textContent = t("Клиент 96L3", "96L3 customer");
      if (steady)
        steady.textContent = t(
          "После настройки — стабильно 70 FPS",
          "Stable at 70 FPS after tuning",
        );
    }
    progress.replaceChildren();
    poolView.forEach((c, i) => {
      const b = el("button", "step");
      b.setAttribute("aria-label", t("Отзыв ", "Review ") + (i + 1));
      b.title = c.querySelector(".review-head b").textContent;
      b.onclick = () => shift(i - index);
      progress.append(b);
    });
    positions();
  }
  layout.onclick = () => {
    list = !list;
    render();
  };
  prev.onclick = () => shift(-1);
  next.onclick = () => shift(1);
  play.onclick = () => {
    stopped = !stopped;
    syncPlay();
  };
  grid.onclick = (e) => {
    if (ignoreClick) return;
    const card = e.target.closest(".review-card");
    if (!card || list) return;
    if (Math.abs(+card.dataset.slot) === 1) shift(+card.dataset.slot);
  };
  region.addEventListener("keydown", (e) => {
    if (
      list ||
      !["ArrowRight", "ArrowLeft"].includes(e.key) ||
      e.target.closest("#reviewControls")
    )
      return;
    e.preventDefault();
    shift(e.key === "ArrowRight" ? 1 : -1);
  });
  viewport.addEventListener("pointerdown", (e) => {
    if (list || e.button !== 0) return;
    ignoreClick = false;
    drag = { start: e.clientX, y: e.clientY };
    clearTimeout(timer);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag || Math.abs(e.clientX - drag.start) < 12) return;
    if (Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.start)) return;
    viewport.setPointerCapture(e.pointerId);
    grid.style.setProperty(
      "--slide",
      Math.max(-55, Math.min(55, (e.clientX - drag.start) * 0.45)) + "px",
    );
    ignoreClick = true;
  });
  function drop(e) {
    if (!drag) return;
    const dx = e.clientX - drag.start;
    drag = null;
    grid.style.removeProperty("--slide");
    if (e.type === "pointerup" && Math.abs(dx) > 33) shift(dx < 0 ? 1 : -1);
    else scheduleReviews();
    setTimeout(() => (ignoreClick = false), 100);
  }
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      scheduleReviews();
    },
    { threshold: 0.35 },
  ).observe(viewport);
  document.addEventListener("visibilitychange", scheduleReviews);
  reduced.addEventListener("change", () => {
    stopped = reduced.matches;
    syncPlay();
  });
  document.querySelectorAll("[data-lang]").forEach((btn) =>
    btn.addEventListener("click", () => {
      decks.forEach((label) => label());
      render();
    }),
  );
  render();
})();
