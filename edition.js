(() => {
  "use strict";
  const q = (s) => document.querySelector(s),
    t = (ru, en) => (document.documentElement.lang === "en" ? en : ru);
  const grid = q("#reviewGrid"),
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
  // Date, author, pack, quote, optional FPS, hardware and Discord metadata.
  // Month only if the day is cropped. IDs stay strings to preserve leading zeroes.
  const quotes = [
    [
      "31.12", "machine?", "Bass Boost",
      "по быстренькому сделали все, пацаны вообще отличные, ни первый раз беру у них какую-то опцию, все четенько!",
      null, null, { id: "708608" },
    ],
    [
      "29.12", "#suicide2rue", "Bass Boost",
      "изи триплы с красивым звуком залетают…",
      null, null, { id: "554521" },
    ],
    [
      "28.12", "xrenao", "Opti Pack PLUS",
      "все клево , но его плавило советую",
      "40 → 70+", "Ryzen 5 3600 · RX 6500 XT · 16 GB", { id: "778780" },
    ],
    [
      "26.12", "Imposter", "Perm Swoofer",
      "Отыграл 5 часов в робране всё работает, не банит",
      null, null, { id: "567102", plan: "permone" },
    ],
    [
      "25.12", "pashoktixii", "Optimization Pack",
      "круто",
      "70–150", "i7-10700F · RTX 5060 · 16 GB DDR4", { id: "044146" },
    ],
    [
      "24.12", "milorx", "Perm Swoofer",
      "У спуфера удобный интерфейс поддержка помогла во всём разобраться,пока 5 часов без бана.Всё гуд",
      null, null, { id: "166649", plan: "permone" },
    ],
    [
      "23.12", "Фалленангел", "Perm Swoofer",
      "ахуенно все советую к покупке сеанс 3 часа в робране досихпор бана нет",
      null, null, { id: "548522", plan: "permone" },
    ],
    [
      "23.12", "мео", "Perm Swoofer",
      "хороший спуфер, не банит в роб ране",
      null, null, { id: "574447", plan: "permone" },
    ],
    [
      "23.12", "Balik", "Perm Swoofer",
      "спуф ворк спс пацанам",
      null, null, { id: "140328", plan: "permone" },
    ],
    [
      "22.12", "stacy", "Bass Boost",
      "5 звезд все четко…",
      null, null, { id: "551144" },
    ],
    [
      "21.12", "most wanted", "Ultra Pack",
      "заебись",
      "170–300+", "Ryzen 7 7800X3D · RTX 4080 Super · 32 GB", { id: "470835" },
    ],
    [
      "12", "SA Herman Curry 353319", "Perm Swoofer",
      "Спуфнуло в робране и расте",
      null, null, { id: "431481", plan: "permone" },
    ],
    [
      "18.12", "SA Herman Curry 353319", "Bass Boost",
      "Очень качественный звук рай для ушей",
      null, null, { id: "391500" },
    ],
    [
      "18.12", "SA Herman Curry 353319", "Ultra Pack",
      "приятный типочек сделал все быстро и без сноса винды +rep",
      "70–120", "i5-12400F · RTX 5060 · 16 GB", { id: "476206" },
    ],
    [
      "13.12", "HeLdY", "Perm Swoofer",
      "Хороший спуфер для раста, играю 3 день и все четко",
      null, null, { id: "302402", plan: "permone" },
    ],
    [
      "13.12", "skank", "Opti Pack PLUS",
      "ахуительно и быстро !!",
      "130 → 180", "Ryzen 5 5600 · RTX 4060 · 32 GB", { id: "071946", gain: "+38,5%" },
    ],
    [
      "12.12", "qwe", "Ultra Pack",
      "Все очень быстро и чотко реально советую долго ломал голову как повысить фпс в расте и наконец-то нашел себе решение покупайте не пожалеете",
      "110–180", "Ryzen 7 8700F · RTX 5060 Ti · 32 GB DDR5", { id: "391315" },
    ],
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
  const recent = quotes.map(([date, name, pack, quote, fps, hardware, meta = {}]) => {
    const card = el("article", "review-card screenshot-review");
    card.dataset.kind = pack === "Bass Boost" ? "bass" : pack.startsWith("Perm ") ? "perm" : "pc";
    if (meta.id) card.dataset.reviewId = meta.id;
    if (meta.plan) card.dataset.plan = meta.plan;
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
      if (meta.gain) result.dataset.gain = meta.gain;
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
  // Each review remains a single DOM element in both the carousel and the list.
  const region = q("#reviews"),
    viewport = q(".review-viewport"),
    nav = q(".review-nav");
  const kinds = [
    ["all", "Все", "All"],
    ["pc", "Оптимизация", "PC tuning"],
    ["perm", "Perm Spoofer", "Perm Spoofer"],
    ["bass", "Bass Boost", "Bass Boost"],
    ["sens", "Sens Pack", "Sens Pack"],
  ];
  let selected = "all",
    list = false,
    index = 0,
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
    const key = type !== "pc" ? type
      : label.includes("ultra") ? "ultra"
      : label.includes("plus") ? "plus"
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
          el("small", "metric-unit", result.dataset.gain ? " FPS · " + result.dataset.gain : "FPS"),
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
        index = 0;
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
      if (item.dataset.plan === "permone") {
        item.querySelector(".review-head small").textContent = t(
          "PERM SWOOFER · 1 ИСПОЛЬЗОВАНИЕ", "PERM SWOOFER · SINGLE USE",
        );
      }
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
      render();
    }),
  );
  render();
})();
