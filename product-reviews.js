(() => {
  "use strict";

  // Capture the complete list after edition.js has populated it. The homepage
  // filters detach cards, so querying the grid on every visit would lose reviews.
  const cards = Array.from(document.querySelectorAll("#reviewGrid .review-card"));
  const aliases = new Map([
    ["OPTIMIZATION PACK", "standard"], ["STANDARD", "standard"],
    ["OPTI PACK PLUS", "plus"], ["OPTI PLUS", "plus"], ["ULTRA PACK", "ultra"],
    ["SENS PACK (RUST)", "sens"], ["SENS PACK", "sens"],
    ["SATURATION PANEL", "graphics"], ["METRO PACK", "metro"], ["BASS BOOST", "bass"],
    ["PERM WOOFER", "perm"], ["PERM SWOOFER", "perm"], ["PERM SPOOFER", "perm"],
    ["TEMP WOOFER", "temp"], ["TEMP SWOOFER", "temp"], ["TEMP SPOOFER", "temp"],
  ]);
  const group = (id) => {
    if (id === "lifetime") return "graphics";
    if (id === "permone" || id === "permlife") return "perm";
    if (["temp1", "temp3", "temp7", "temp30"].includes(id)) return "temp";
    return id;
  };
  const t = (ru, en) => document.documentElement.lang === "en" ? en : ru;
  const text = (node, selector) => node.querySelector(selector)?.textContent.trim() || "";
  function make(tag, cls, value) {
    const node = document.createElement(tag);
    node.className = cls;
    if (value) node.textContent = value;
    return node;
  }

  function review(card) {
    // Rebuild only the content, never the carousel's IDs, hidden states or filters.
    const item = make("article", "pr-entry");
    const line = make("div", "pr-author");
    const name = card.querySelector(".anonymous")
      ? t("Клиент 96L3", "96L3 customer")
      : text(card, ".review-head b");
    line.append(make("b", "", name));
    const stamp = text(card, ".review-head time");
    if (stamp) line.append(make("span", "", stamp));
    item.append(line, make("blockquote", "", text(card, ".quote")));
    const fps = text(card, ".review-result strong");
    if (fps) {
      const report = make("div", "pr-metrics");
      const spec = text(card, ".review-result > span:not(.steady)");
      report.append(make("b", "", fps.replace(/\s*→\s*/, " → ").replace(/\s*FPS$/, " FPS")));
      if (spec) report.append(make("span", "", spec));
      item.append(report);
    }
    return item;
  }

  window.renderProductReviews = (container, id) => {
    if (!container) return;
    const key = group(id);
    const matches = cards.filter((card) => {
      if (!text(card, ".quote")) return false;
      // A review with an explicit plan belongs to that plan only.
      if (card.dataset.plan) return card.dataset.plan === id;
      return aliases.get(text(card, ".review-head small").toUpperCase()) === key;
    });
    const section = make("section", "product-reviews");
    const heading = make("div", "pr-heading");
    const title = make("h2", "", t("Отзывы из Discord", "Discord reviews"));
    const invite = make("a", "", t("Оставить отзыв ↗", "Write a review ↗"));
    invite.href = "https://discord.gg/96l3pub";
    invite.target = "_blank";
    invite.rel = "noopener noreferrer";
    heading.append(title, invite);
    section.append(heading);
    container.replaceChildren(section);

    if (!matches.length) {
      section.classList.add("pr-empty");
      title.textContent = t("Уже попробовал?", "Tried it yet?");
      invite.textContent = t("Оставить отзыв в Discord ↗", "Review on Discord ↗");
      return;
    }
    title.append(make("span", "", String(matches.length)));
    const first = make("div", "pr-grid");
    first.append(...matches.slice(0, 2).map(review));
    section.append(first);
    if (matches.length > 2) {
      const more = make("button", "pr-more");
      const rest = make("div", "pr-grid");
      more.type = "button";
      rest.append(...matches.slice(2).map(review));
      function expand(open) {
        rest.hidden = !open;
        more.setAttribute("aria-expanded", String(open));
        more.textContent = open
          ? t("Свернуть отзывы −", "Show fewer reviews −")
          : t("Показать ещё ", "Show more reviews ") + "(" + rest.childElementCount + ") +";
      }
      more.addEventListener("click", () => expand(rest.hidden));
      expand(false);
      section.append(more, rest);
    }
    if (matches.some((card) => card.querySelector(".review-result strong"))) {
      section.append(make("p", "pr-note", t(
        "Игроки указывают FPS на своих ПК. Результат зависит от игры и конфигурации.",
        "Players report FPS on their own PCs. Results vary by game and hardware.",
      )));
    }
  };

  const initial = document.querySelector("#packPage [data-product-reviews]");
  if (initial) window.renderProductReviews(initial, initial.dataset.productReviews);
})();
