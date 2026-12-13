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
      if (!flight.length && !paused && visible && !document.hidden)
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
    const area = host.querySelector(".pass-stack");
    let requested = 0, flight = [];
    function render() {
      items.forEach((item, i) => {
        item.dataset.rank = (i - active + items.length) % items.length;
      });
      counter.textContent =
        String(active + 1).padStart(2, "0") +
        " / " +
        String(items.length).padStart(2, "0");
      labels();
    }
    function finishFlight() {
      // The DOM already contains the target arrangement.
      for (const animation of flight) animation.finish();
    }
    function swap() {
      if (flight.length) return;
      if (requested === active) return schedule();
      active = requested;
      render();
      if (reduced.matches || document.hidden || !area.offsetWidth || !area.animate)
        return schedule();

      // Identical offsets keep both passes in sync even when a frame is missed.
      // Depth changes only while the passes are side by side, with a clear gap.
      const front = { transform: "var(--front-pose)", filter: "brightness(1)", zIndex: "2" };
      const rear = { transform: "var(--rear-pose)", filter: "brightness(.78)", zIndex: "1" };
      const open = { transform: "var(--open-pose)", filter: "brightness(.99)" };
      flight = items.map((item, i) => {
        const [from, to] = i === active ? [rear, front] : [front, rear];
        return item.animate([
          { ...from, offset: 0, easing: "cubic-bezier(.38,0,.24,1)" },
          { ...open, offset: .47, zIndex: from.zIndex },
          { ...open, offset: .53, zIndex: to.zIndex, easing: "cubic-bezier(.35,0,.18,1)" },
          { ...to, offset: 1 },
        ], { duration: 840 });
      });
      Promise.allSettled(flight.map(a => a.finished)).then(() => {
        flight = [];
        swap();
      });
    }
    function move(step, manual = false) {
      clearTimeout(timer);
      if (manual) {
        paused = true;
        labels();
      }
      // Taps during the current swap change only the final requested position.
      requested = (requested + step + items.length) % items.length;
      swap();
    }
    prev.onclick = () => move(-1, true);
    next.onclick = () => move(1, true);
    pause.onclick = () => {
      paused = !paused;
      labels();
      schedule();
    };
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
        if (!visible) finishFlight();
        schedule();
      },
      { threshold: 0.2 },
    ).observe(host);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) finishFlight();
      schedule();
    });
    reduced.addEventListener("change", () => {
      paused = reduced.matches;
      if (paused) finishFlight();
      labels();
      schedule();
    });
    render();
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
  // Only cards that identify real hardware are eligible. The older cards use
  // a slash, newer ones use a middle dot. Never infer hardware from FPS.
  function hardwareFilter() {
    const specs = pool.flatMap((card) => {
      const row = card.querySelector(".review-result > span:not(.steady)");
      if (!row) return [];
      const names = row.textContent.split(/\s*[·/]\s*/);
      const cpu = names.find((v) => /^(?:Ryzen|i[3579]-)/i.test(v)) || "";
      const graphics = names.find((v) => /^(?:RTX|GTX|RX)\s/i.test(v)) || "";
      const gpu = graphics.replace(/\s+\d+\s*GB$/i, "");
      if (!cpu && !gpu) return [];
      const match = el("small", "hw-match");
      match.hidden = true;
      row.after(match);
      return [{ card, cpu, gpu, match }];
    });
    const button = el("button", "hw-toggle");
    button.type = "button";
    button.id = "hardwareToggle";
    button.setAttribute("aria-controls", "hardwareFilter");
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2.7"/><path d="M8 21h8m-4-4v4M7.5 11h2l1.5-3 2 5 1.7-3h1.8"/></svg><span></span>';
    layout.before(button);
    const panel = el("div", "hw-box");
    panel.id = "hardwareFilter";
    panel.hidden = true;
    const fields = el("div", "hw-fields");
    const reset = el("button", "hw-reset");
    reset.type = "button";
    const status = el("div", "hw-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    panel.append(fields, status);
    viewport.before(panel);
    let restoreIndex = index;
    const clean = (s) =>
      s
        .toLowerCase()
        // A pasted model may include VRAM, e.g. "RTX 4060 Ti 16 ГБ".
        // Match the GPU name only. The review keeps its reported memory.
        .replace(/[ (,-]\s*\d{1,2}\s*(?:gb|гб)\s*\)?\s*$/i, "")
        .replace(/[^a-z0-9]/g, "")
        .replace(/^(?:(?:amd|intel|core|nvidia|geforce|radeon))+/, "");
    // Tiers and brands can be omitted from a model number, but suffixes
    // such as Ti, Super, X and F are significant for an exact match.
    const model = (v) =>
      clean(v).replace(/^(?:ryzen|r|i)[3579](?=\d{4,5})|^(?:gtx|rtx|rx)|^ryzen(?=\d{4})/, "");
    function exact(value, query) {
      if (!value || !query) return false;
      const number = model(query);
      if (!/^\d{4,5}[a-z0-9]*$/.test(number) || model(value) !== number) return false;
      const normalized = clean(query).replace(/^r(?=[3579])/, "ryzen");
      return (
        normalized === number ||
        clean(value) === normalized ||
        (normalized === "ryzen" + number && clean(value).startsWith("ryzen"))
      );
    }
    function family(value, query, type) {
      const key = clean(query);
      if (!key || !value) return "";
      const v = clean(value);
      if (type === "gpu") {
        const series = key.match(/^(rtx|gtx|rx)(\d{2})(?:\d{2}[a-z]*|xx)?$/);
        if (series && v.startsWith(series[1] + series[2]))
          return series[1].toUpperCase() + " " + series[2] + "xx";
      } else {
        const n = model(query);
        if (/^\d{4}x3d$/.test(n) && v.endsWith("x3d")) return "Ryzen X3D";
        if (/^\d{4}[a-z0-9]*$/.test(n) && /^(?:ryzen|r[3579]|\d)/.test(key)) {
          if (v.startsWith("ryzen") && model(value)[0] === n[0]) return "Ryzen " + n[0] + "000";
        }
        if (
          /^i[3579]\d{5}[a-z]*$/.test(key) &&
          v.startsWith("i") &&
          n.slice(0, 2) === model(value).slice(0, 2)
        )
          return "Intel Core " + n.slice(0, 2) + "xxx";
      }
      return "";
    }
    function changed() {
      index = 0;
      render();
    }

    function field(type) {
      const names = Array.from(new Set(specs.map((row) => row[type]).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, "en", { numeric: true }),
      );
      const root = el("div", "hw-field");
      const label = el("label", "", type.toUpperCase());
      const input = el("input", "");
      input.type = "text";
      input.id = "review-" + type;
      label.htmlFor = input.id;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.maxLength = 48;
      input.setAttribute("role", "combobox");
      input.setAttribute("aria-autocomplete", "list");
      input.setAttribute("aria-expanded", "false");
      const menu = el("div", "hw-options");
      menu.id = input.id + "-options";
      menu.setAttribute("role", "listbox");
      menu.hidden = true;
      input.setAttribute("aria-controls", menu.id);
      const arrow = el("button", "hw-chevron");
      arrow.type = "button";
      arrow.tabIndex = -1;
      arrow.setAttribute("aria-controls", menu.id);
      arrow.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m5 8 5 5 5-5"/></svg>';
      root.append(label, input, arrow, menu);
      fields.append(root);
      let cursor = -1;
      function hide() {
        menu.hidden = true;
        cursor = -1;
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
      }
      function choose(value) {
        input.value = value;
        hide();
        changed();
        input.blur();
      }
      function show(filter = false) {
        hide();
        const key = filter ? clean(input.value) : "";
        const rows = names.filter(
          (v) =>
            !key ||
            clean(v).includes(key) ||
            clean(v)
              .replace(/^ryzen/, "r")
              .includes(key) ||
            exact(v, key),
        );
        if (!rows.length) return;
        menu.replaceChildren();
        const any = t("Любая модель", "Any model");
        const values = key ? rows : ["", ...rows];
        values.forEach((value, i) => {
          const option = el("div", "hw-option", value || any);
          option.id = menu.id + "-" + i;
          option.setAttribute("role", "option");
          option.setAttribute("aria-selected", String(value === input.value));
          option.dataset.model = value;
          option.onmousedown = (e) => e.preventDefault();
          option.onclick = () => choose(value);
          menu.append(option);
        });
        menu.hidden = false;
        menu.scrollTop = 0;
        input.setAttribute("aria-expanded", "true");
      }
      input.oninput = () => {
        changed();
        show(true);
      };
      input.onfocus = () => {
        if (menu.hidden) show();
      };
      input.onclick = () => {
        if (menu.hidden) show();
      };
      input.onkeydown = (e) => {
        if (e.key === "Escape") {
          hide();
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (cursor !== -1) choose(menu.children[cursor].dataset.model);
          else {
            hide();
            input.blur();
          }
          return;
        }
        if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        if (menu.hidden) show();
        const n = menu.childElementCount;
        const delta = e.key === "ArrowUp" ? -1 : 1;
        if (cursor !== -1) menu.children[cursor].classList.remove("current");
        cursor = cursor === -1 && delta === -1 ? n - 1 : (cursor + delta + n) % n;
        const target = menu.children[cursor];
        target.classList.add("current");
        input.setAttribute("aria-activedescendant", target.id);
        target.scrollIntoView({ block: "nearest" });
      };
      arrow.onmousedown = (e) => e.preventDefault();
      arrow.onclick = () => {
        if (!menu.hidden) hide();
        else {
          if (matchMedia("(pointer:fine)").matches) input.focus({ preventScroll: true });
          show();
        }
      };
      root.onfocusout = (e) => {
        if (!root.contains(e.relatedTarget)) hide();
      };
      document.addEventListener("pointerdown", (e) => {
        if (!menu.hidden && !root.contains(e.target)) hide();
      });
      return {
        input,
        hide,
        translate() {
          const name =
            type === "cpu" ? t("Процессор", "Processor") : t("Видеокарта", "Graphics card");
          input.placeholder = name;
          input.setAttribute("aria-label", name);
          menu.setAttribute("aria-label", name);
          arrow.setAttribute("aria-label", name);
        },
      };
    }
    const cpu = field("cpu"),
      gpu = field("gpu");
    fields.append(reset);
    function clear() {
      cpu.input.value = gpu.input.value = "";
      cpu.hide();
      gpu.hide();
    }
    function close() {
      panel.hidden = true;
      clear();
    }
    button.onclick = () => {
      if (panel.hidden) {
        restoreIndex = index;
        panel.hidden = false;
        changed();
      } else {
        close();
        index = restoreIndex;
        render();
      }
    };
    reset.onclick = () => {
      clear();
      changed();
    };
    function filtered() {
      const open = !panel.hidden;
      button.lastElementChild.textContent = t("Похожие на мой ПК", "PCs like mine");
      button.setAttribute("aria-expanded", String(open));
      region.classList.toggle("matching", open);
      for (const row of specs) row.match.hidden = true;
      if (!open) return null;
      cpu.translate();
      gpu.translate();
      reset.textContent = t("Сбросить", "Reset");
      const a = cpu.input.value.trim(),
        b = gpu.input.value.trim();
      reset.disabled = !a && !b;
      if (!a && !b) {
        status.textContent = t(
          "Выбери модель или введи свою. Достаточно одного поля.",
          "Select a model or type your own. One field is enough.",
        );
        return specs.map((r) => r.card);
      }
      const rows = specs.map((row) => {
        const cpuHit = exact(row.cpu, a),
          gpuHit = exact(row.gpu, b);
        const series = [family(row.cpu, a, "cpu"), family(row.gpu, b, "gpu")].filter(Boolean);
        return { ...row, cpuHit, gpuHit, series, hits: Number(cpuHit) + Number(gpuHit) };
      });
      const best = Math.max(0, ...rows.map((row) => row.hits));
      const matches = best
        ? rows.filter((row) => row.hits === best)
        : rows.filter((row) => row.series.length).sort((a, b) => b.series.length - a.series.length);
      for (const row of matches) {
        const matched =
          row.cpuHit && row.gpuHit
            ? t("Те же CPU и GPU", "Same CPU and GPU")
            : row.cpuHit
              ? t("Тот же процессор", "Same processor")
              : t("Та же видеокарта", "Same graphics card");
        row.match.dataset.exact = String(Boolean(best));
        row.match.textContent = best
          ? matched
          : t("Та же серия · ", "Same series · ") + row.series.join(" / ");
        row.match.hidden = false;
      }
      const hint = !matches.length
        ? t(
            "Нет отзывов с таким железом. Попробуй другую модель.",
            "No reviews for this hardware. Try another model.",
          )
        : !best
          ? t("Нет точных совпадений. В той же серии", "No exact matches. Same series")
          : a && b && best === 1
            ? t("Совпадения по одному компоненту", "One component matches")
            : t("Точные совпадения", "Exact matches");
      status.textContent = matches.length ? hint + " · " + matches.length : hint;
      return matches.map((row) => row.card);
    }
    return { filtered, close };
  }
  const matcher = hardwareFilter();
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
    count.textContent = number(n ? index + 1 : 0) + " / " + number(n);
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
    const matched = matcher.filtered();
    poolView = matched || pool.filter(
      (c) => selected === "all" || c.dataset.kind === selected,
    );
    region.classList.toggle("browse", list);
    viewport.hidden = poolView.length === 0;
    grid.classList.toggle("single-match", !!matched && poolView.length === 1);
    grid.replaceChildren(...poolView);
    controls.replaceChildren();
    for (const [key, ru, en] of kinds) {
      const button = el("button", "", t(ru, en));
      button.dataset.review = key;
      button.setAttribute("aria-pressed", String(!matched && key === selected));
      button.append(
        el(
          "span",
          "",
          pool.filter((c) => key === "all" || c.dataset.kind === key).length,
        ),
      );
      button.onclick = () => {
        matcher.close();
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
    layout.disabled = poolView.length < 2;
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
      e.target.closest("#reviewControls, .hw-box")
    )
      return;
    e.preventDefault();
    shift(e.key === "ArrowRight" ? 1 : -1);
  });
  viewport.addEventListener("pointerdown", (e) => {
    if (list || poolView.length < 2 || e.button !== 0) return;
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
