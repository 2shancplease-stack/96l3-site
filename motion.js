/* V17 — the shopping state is synchronous. Effects only mirror the result. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canMove = () => !reduced.matches && !document.hidden && !!Element.prototype.animate;
  const easing = "cubic-bezier(.2,.8,.2,1)";
  const narrow = matchMedia("(max-width:760px)");
  const basket = () => document.querySelector(narrow.matches ? "#mCart" : "#bag");
  const track = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) e.target.classList.toggle("art-on", e.isIntersecting);
    },
    { threshold: 0.06 },
  );
  function watch() {
    for (const el of track) {
      if (el.isConnected) continue;
      observer.unobserve(el);
      track.delete(el);
    }
    for (const el of document.querySelectorAll(
      ".tile .artwell, #packPage .artwell",
    )) {
      if (track.has(el)) continue;
      track.add(el);
      observer.observe(el);
    }
  }

  function run(node, frames, duration, options = {}, finish) {
    const a = node.animate(frames, { duration, easing, ...options });
    const end = () => {
      active.delete(a);
      if (finish) finish(a.playState === "finished");
    };
    active.add(a);
    a.onfinish = a.oncancel = end;
    return a;
  }
  const active = new Set();
  function stop() {
    cleanScene();
    for (const a of active) a.cancel();
    active.clear();
  }
  reduced.addEventListener("change", stop);
  narrow.addEventListener("change", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  const rect = (node) => node?.getBoundingClientRect();
  const onScreen = (r) => r && r.height > 0 && r.width > 0 && r.bottom > 70 && r.top < innerHeight;
  const emblemOf = (node) => node?.querySelector(".license-deck, .mini-stamp") || node?.querySelector(".artwell");
  const center = (r) => ({
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    size: Math.min(r.width, r.height),
  });
  function ghost(item, size, className) {
    const chip = document.createElement("div");
    chip.className = "pack-ghost " + className;
    chip.setAttribute("aria-hidden", "true");
    chip.style.setProperty("--ink", item.color);
    chip.style.width = size + "px";
    chip.innerHTML = item.featured ? window.SHOP.licenseMark(item.id) : packArt(item);
    if (item.featured) chip.classList.add("pass-ghost");
    document.body.append(chip);
    return chip;
  }
  const at = (x, y, k, r = 0) =>
    `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${k}) rotate(${r}deg)`;
  function ping() {
    const bag = basket(),
      count = document.querySelector(narrow.matches ? "#mQty" : "#bagCount");
    if (!canMove() || !bag.classList.contains("filled")) return;
    run(
      count,
      [
        { transform: "scale(1)" },
        { transform: "scale(1.43)", offset: 0.35 },
        { transform: "scale(.91)", offset: 0.72 },
        { transform: "scale(1)" },
      ],
      375,
    );
    run(
      bag.querySelector("svg"),
      [
        { transform: "none" },
        { transform: "translateY(3px) rotate(10deg)" },
        { transform: "translateY(-2px) rotate(-6deg)" },
        { transform: "none" },
      ],
      390,
    );
  }
  function fly(item, button) {
    if (!canMove() || !button) return;
    const product = button.closest(".product, .tile, .license-tile");
    let source = rect(emblemOf(product));
    if (!onScreen(source) || source.top < 34 || source.bottom > innerHeight + 36) source = rect(button);
    // Between the phone and desktop layouts the receipt covers the usual
    // bag button. Land on the receipt's own cart action in that case.
    const destination = () =>
      (!narrow.matches && innerWidth < 980 && document.querySelector("#island.bag-live .added-open")) ||
      basket();
    const target = rect(destination());
    if (!onScreen(source) || !target.width || !target.height) return;
    const a = center(source),
      b = center(target),
      d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d < 95) return ping();
    const size = Math.max(51, Math.min(112, a.size * 0.8));
    const chip = ghost(item, size, "flying");
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const arc = Math.min(116, d * 0.23) * (a.x > innerWidth / 2 ? -1 : 1);
    const frames = Array.from({ length: 25 }, (_, j) => {
      const p = j / 24,
        k = Math.sin(Math.PI * p);
      return {
        opacity: Math.min(1, 0.31 + p * 6, (1 - p) * 11),
        transform: at(
          a.x + dx * p + k * arc,
          a.y + dy * p - k * Math.min(d * 0.16, 86),
          0.85 - 0.66 * p + 0.34 * k,
          18 * k,
        ),
      };
    });
    const duration = Math.max(415, Math.min(645, 305 + d * 0.37));
    let frame;
    const flight = run(chip, frames, duration, { easing: "cubic-bezier(.3,.02,.46,1)" }, (done) => {
      cancelAnimationFrame(frame);
      chip.remove();
      if (done) ping();
    });
    // The island grows while the item flies. Correct only its endpoint.
    if (!narrow.matches) {
      const follow = () => {
        if (flight.playState !== "running" && !flight.pending) return;
        const now = center(rect(destination()));
        const progress = flight.effect.getComputedTiming().progress || 0;
        chip.style.translate = (now.x - b.x) * progress + "px " + (now.y - b.y) * progress + "px";
        frame = requestAnimationFrame(follow);
      };
      frame = requestAnimationFrame(follow);
    }
  }

  // Capture geometry before the hash route swaps sections. Moving the ink
  // separately keeps text and SVGs crisp even on very wide or tall screens.
  const page = document.getElementById("packPage");
  const catalogue = document.getElementById("top");
  const curve = "cubic-bezier(.27,.72,.23,1)";
  let previous, scene;
  function capture(node) {
    if (!node || !canMove()) return null;
    const frame = rect(node);
    if (!onScreen(frame)) return null;
    const tile = node.matches(".tile, .license-tile");
    const title = tile ? node.querySelector("h3") : page.querySelector("h1");
    return {
      node,
      frame,
      emblem: rect(emblemOf(node)),
      title: rect(title),
      font: parseFloat(getComputedStyle(title).fontSize),
      scroll: tile ? Math.max(0, -rect(catalogue).top) : 0,
    };
  }
  function before() {
    previous = null;
    if (page.hidden || !canMove()) return;
    const item = window.SHOP.products[document.body.dataset.pack];
    if (item) previous = { item, to: capture(page.querySelector(".stage")) };
  }

  // This layer owns no controls, copied forms or duplicated IDs. The actual
  // catalogue stays in place behind the expanding card until the wipe covers it.
  function cleanScene() {
    if (!scene) return;
    const { surface, chip, headline, tile, opening, timer, transitions } = scene;
    scene = null;
    clearTimeout(timer);
    // Finish atomically, even when a resize, hash change or slow compositor
    // interrupts the transition. Do not cancel a later add-to-cart flight.
    for (const animation of transitions) animation.cancel();
    surface.remove();
    chip?.remove();
    headline?.remove();
    tile?.classList.remove("pack-source", "pack-label-source");
    page.classList.remove("pack-enter", "pack-carry");
    catalogue.classList.remove("pack-return");
    if (opening) {
      catalogue.classList.remove("pack-behind");
      catalogue.inert = false;
      catalogue.scrollTop = 0;
    }
  }
  function rise(item, from, to, opening) {
    const a = from.frame,
      time = opening ? 510 : 375;
    const surface = document.createElement("div");
    surface.className = "pack-sheet";
    surface.setAttribute("aria-hidden", "true");
    surface.style.setProperty("--sheet-ink", item.color);
    document.body.append(surface);
    const current = (scene = { surface, tile: from.node, opening, transitions: [] });
    if (opening) {
      catalogue.inert = true;
      catalogue.classList.add("pack-behind");
      catalogue.scrollTop = from.scroll;
      page.classList.add("pack-enter");
    } else catalogue.classList.add("pack-return");
    const route = (node, frames) => run(node, opening ? frames : frames.reverse(), time, { easing: curve });
    const w = document.documentElement.clientWidth,
      h = innerHeight;
    const radius = narrow.matches ? 21 : 26;
    const small = `translate3d(${a.x}px,${a.y}px,0) scale(${a.width / w},${a.height / h})`;
    const round = `${(radius * w) / a.width}px / ${(radius * h) / a.height}px`;
    const full = `translate3d(-4px,-4px,0) scale(${(w + 8) / w},${(h + 8) / h})`;
    const card = { transform: small, borderRadius: round, opacity: 0.08 };
    const screen = { transform: full, borderRadius: "0px", opacity: 1 };
    const frames = opening
      ? [card, { opacity: 1, offset: 0.3 }, { ...screen, offset: 0.92 }, screen]
      : [screen, { opacity: 1, offset: 0.73 }, card];
    run(surface, frames, time, { easing: curve }, () => {
      if (scene === current) cleanScene();
    });
    if (opening) {
      run(catalogue, [{ opacity: 1 }, { opacity: 0.1 }], time, { easing: curve });
      const stage = to.node;
      run(
        stage,
        [
          { opacity: 0, transform: "scale(.87)" },
          { opacity: 1, transform: "none" },
        ],
        332,
        { delay: 85, fill: "backwards", easing: curve },
      );
      const details = page.querySelectorAll(".details > :not(h1),.pack-tools");
      details.forEach((node, i) =>
        run(
          node,
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" },
          ],
          245,
          { delay: 128 + i * 12, fill: "backwards" },
        ),
      );
    }
    if (onScreen(from.emblem) && onScreen(to.emblem)) {
      const first = center(from.emblem),
        last = center(to.emblem);
      // Move only the decorative artwork. The live controls stay on the page.
      const deck = from.node.querySelector(".license-deck");
      let chip;
      if (deck) {
        chip = deck.cloneNode(true);
        chip.removeAttribute("data-scene");
        chip.dataset.family = item.family;
        chip.classList.remove("playing");
        chip.classList.add("pack-ghost", "license-transfer");
        chip.style.width = to.emblem.width + "px";
        document.body.append(chip);
      } else {
        chip = ghost(item, last.size, "lifting");
      }
      current.chip = chip;
      const source = at(first.x, first.y, first.size / last.size);
      const end = at(last.x, last.y, 1);
      from.node.classList.add("pack-source");
      if (opening) page.classList.add("pack-carry");
      route(chip, [
        { transform: source, opacity: 1 },
        { transform: end, opacity: 1 },
      ]);
    }
    if (onScreen(from.title) && onScreen(to.title)) {
      from.node.classList.add("pack-label-source");
      if (opening) {
        const heading = page.querySelector("h1");
        const dx = from.title.x - to.title.x,
          dy = from.title.y - to.title.y;
        run(
          heading,
          [
            {
              transformOrigin: "0 0",
              transform: `translate3d(${dx}px,${dy}px,0) scale(${from.font / to.font})`,
            },
            { transformOrigin: "0 0", transform: "translate3d(0,0,0) scale(1)" },
          ],
          time,
          { easing: curve },
        );
      } else {
        const headline = (current.headline = document.createElement("div"));
        headline.className = "pack-heading";
        headline.textContent = item.name;
        headline.style.fontSize = to.font + "px";
        headline.setAttribute("aria-hidden", "true");
        document.body.append(headline);
        const position = (box, k) => `translate3d(${box.left}px,${box.top}px,0) scale(${k})`;
        const start = position(from.title, from.font / to.font),
          end = position(to.title, 1);
        route(headline, [{ transform: start }, { transform: end }]);
      }
    } else if (opening) {
      run(page.querySelector("h1"), [{ opacity: 0 }, { opacity: 1 }], 250, {
        delay: 155,
        fill: "backwards",
      });
    }
    current.transitions = Array.from(active);
    current.timer = setTimeout(() => {
      if (scene === current) cleanScene();
    }, time + 48);
  }
  function back(node) {
    const from = capture(node);
    const outgoing = previous;
    previous = null;
    if (!from || !outgoing?.to || !page.hidden) return;
    const { item, to } = outgoing;
    if (item.featured) {
      if (node.querySelector(".license-deck")?.dataset.variant !== item.id) return;
    } else if (node.dataset.pack !== (item.id === "lifetime" ? "graphics" : item.id)) return;
    rise(item, from, to, false);
  }
  function open(item, from, switching) {
    const outgoing = previous;
    previous = null;
    if (!canMove()) return;
    const stage = page.querySelector(".stage"),
      to = capture(stage);
    if (!to) return;
    if (from?.node?.isConnected && catalogue.hidden) {
      rise(item, from, to, true);
      return;
    }
    // A direct link fades in. When switching variants, retain the previous
    // tint until the new product has settled.
    if (switching && outgoing) {
      const old = outgoing.item;
      if (old.color !== item.color && window.CSS?.registerProperty) {
        run(stage, [{ "--page-light": old.color }, { "--page-light": item.color }], 350);
      }
      const image = stage.querySelector(".artwell");
      run(
        image,
        [
          { opacity: 0, scale: ".83", rotate: "-6deg" },
          { opacity: 1, scale: "1", rotate: "0deg" },
        ],
        330,
      );
      if (old.color !== item.color && onScreen(outgoing.to?.emblem)) {
        const a = center(outgoing.to.emblem);
        const el = ghost(old, a.size, "retiring");
        run(
          el,
          [
            { opacity: 1, transform: at(a.x, a.y, 1) },
            { opacity: 0, transform: at(a.x, a.y, 0.83, 6) },
          ],
          155,
          {},
          () => el.remove(),
        );
      }
      run(
        page.querySelector(".details h1"),
        [
          { opacity: 0.25, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        245,
      );
    } else {
      run(
        stage,
        [
          { opacity: 0.52, transform: "translateY(13px)" },
          { opacity: 1, transform: "none" },
        ],
        300,
      );
      run(
        stage.querySelector(".artwell"),
        [{ transform: "rotate(-6deg) scale(.83)" }, { transform: "none" }],
        460,
      );
    }
    const parts = page.querySelectorAll(".details > :not(.cap,h1,.variants), .pack-tools");
    parts.forEach((node, i) =>
      run(
        node,
        [
          { transform: "translateY(10px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        280,
        { fill: "backwards", delay: 10 + i * 15 },
      ),
    );
  }
  window.addEventListener("resize", () => {
    if (scene) stop();
  });
  window.addEventListener(
    "wheel",
    () => {
      if (scene) stop();
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    () => {
      if (scene) stop();
    },
    { passive: true },
  );
  window.packMotion = { watch, fly, capture, open, stop, before, back };
})();
