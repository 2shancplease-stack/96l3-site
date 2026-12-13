(() => {
  const root = document.getElementById("island"),
    nav = root.querySelector("nav"),
    menu = root.querySelector(".island-menu");
  const small = matchMedia("(max-width: 979px)");
  const gift = document.getElementById("giftToggle"),
    popup = document.getElementById("giftCoupon");
  const currency = document.getElementById("currencyToggle"),
    options = document.getElementById("currencyMenu");
  // Active section is persistent, pointer/keyboard previews are temporary.
  // Never set aria-current in response to hover alone.
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  const menuMark = nav.querySelector(".nav-glider");
  let active, preview, selected, jumping, settleId;
  function paint() {
    const link = preview || active;
    if (small.matches || !link) return;
    if (selected !== link) {
      selected?.classList.remove("aim");
      link.classList.add("aim");
      selected = link;
    }
    const box = link.getBoundingClientRect();
    const x = box.left - nav.getBoundingClientRect().left;
    menuMark.style.setProperty("--x", x + "px");
    menuMark.style.setProperty("--w", box.width + "px");
  }
  function showPreview(link) {
    if (link === preview || small.matches) return;
    preview = link;
    paint();
  }
  function mark(link) {
    if (link !== active) {
      active?.classList.remove("active");
      active?.removeAttribute("aria-current");
      active = link;
      active.classList.add("active");
      active.setAttribute("aria-current", "location");
    }
    if ((preview || active) !== selected) paint();
  }
  function visibleSection() {
    if (document.getElementById("top").hidden) return links[0];
    const y = Math.max(124, Math.min(innerHeight * 0.3, 260));
    for (let i = sections.length - 1; i > 0; i--)
      if (sections[i].getBoundingClientRect().top <= y) return links[i];
    return links[0];
  }
  // Anchor navigation may go past several other sections. Commit the
  // destination now, then resume automatic tracking when scrolling settles.
  function release() {
    clearTimeout(settleId);
    jumping = null;
    mark(visibleSection());
  }
  // Slow frames during an animated scroll must not select intermediate links.
  // Ignore a scrollend from an earlier jump when the user clicks twice.
  document.addEventListener("scrollend", () => {
    if (jumping && visibleSection() === jumping) release();
  });
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let compact = false;
  function fitHeader() {
    // Separate thresholds stop trackpad bounce from reversing the animation.
    const next = scrollY > (compact ? 36 : 84);
    if (next === compact) return;
    compact = next;
    root.classList.toggle("morphing", !still.matches);
    root.classList.toggle("compact", compact);
  }
  function finishFit() {
    root.classList.remove("morphing");
  }
  root.addEventListener("transitionend", e => {
    if (e.target === root && e.propertyName === "height") finishFit();
  });
  still.addEventListener("change", finishFit);
  function onScroll() {
    if (jumping) {
      clearTimeout(settleId);
      settleId = setTimeout(release, 500);
    } else {
      mark(visibleSection());
    }
    fitHeader();
  }
  function jump(hash) {
    const link = links.find(a => a.hash === hash) || links[0];
    clearTimeout(settleId);
    jumping = link;
    preview = null;
    mark(link);
    // Includes no-scroll cases, e.g. clicking an already active anchor.
    settleId = setTimeout(release, 500);
  }
  function interrupt() {
    if (jumping || preview) {
      preview = null;
      release();
    }
  }
  for (const link of links) {
    // A sliding link can cross a stationary cursor after an anchor click.
    // Preview only when the user actually moves the mouse or pen.
    link.addEventListener("pointermove", e => {
      if (e.pointerType !== "touch") showPreview(link);
    });
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) showPreview(link);
    });
    link.addEventListener("blur", () => {
      if (preview === link) showPreview(null);
    });
  }
  nav.addEventListener("pointerleave", () => showPreview(null));
  nav.querySelector(".nav-discord").addEventListener("pointerenter", () => showPreview(null));
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const link = e.target.closest('a[href^="#"]');
    if (link && (link.hash === "#top" || links.some(a => a.hash === link.hash)))
      jump(link.hash);
  });
  window.addEventListener("wheel", interrupt, { passive: true });
  window.addEventListener("touchstart", interrupt, { passive: true });
  window.addEventListener("pointerdown", e => {
    if (!nav.contains(e.target)) interrupt();
  });
  window.addEventListener("keydown", e => {
    if (["PageDown","PageUp","Home","End","ArrowUp","ArrowDown"," "].includes(e.key)) interrupt();
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", () => jump(location.hash));
  new ResizeObserver(() => {
    if (!jumping) mark(visibleSection());
  }).observe(document.body);
  if (location.hash) jump(location.hash);
  onScroll();
  function positionGift() {
    if (!popup.hidden) {
      const b = gift.getBoundingClientRect(),
        middle = b.left + b.width / 2;
      const left = Math.max(
        12,
        Math.min(
          document.documentElement.clientWidth - popup.offsetWidth - 12,
          middle - popup.offsetWidth / 2,
        ),
      );
      popup.style.setProperty(
        "--gift-x",
        left - gift.parentElement.getBoundingClientRect().left + "px",
      );
      popup.style.setProperty("--pointer-x", middle - left - 5 + "px");
    }
  }
  function size() {
    paint();
    positionGift();
  }
  function toggle(open) {
    root.classList.toggle("expanded", open);
    menu.setAttribute("aria-expanded", String(open));
    if (open) requestAnimationFrame(size);
  }
  function closePops() {
    if (!popup.hidden) document.getElementById("giftClose").click();
    options.classList.remove("open");
  }
  menu.addEventListener("click", (e) => {
    closePops();
    toggle(!root.classList.contains("expanded"));
    if (root.classList.contains("expanded") && e.detail === 0)
      nav.querySelector("a").focus({preventScroll:true});
    else menu.focus({preventScroll:true});
  });
  root.addEventListener(
    "click",
    (e) => {
      if (!e.target.closest(".island-menu")) toggle(false);
      if (e.target.closest("#currencyToggle") && !popup.hidden) {
        document.getElementById("giftClose").click();
        currency.focus({ preventScroll: true });
      }
      requestAnimationFrame(size);
    },
    true,
  );
  document.addEventListener("click", (e) => {
    if (!root.contains(e.target)) toggle(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("expanded")) {
      toggle(false);
      menu.focus();
    }
  });
  root.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !root.contains(e.relatedTarget)) toggle(false);
  });
  small.addEventListener("change", () => {
    toggle(false);
    preview = null;
    size();
  });
  let lastWidth = innerWidth;
  window.addEventListener("resize", () => {
    // Mobile browser bars can change height in the middle of a scroll.
    if (innerWidth !== lastWidth) {
      lastWidth = innerWidth;
      finishFit();
    }
    size();
  });
  new MutationObserver(() => requestAnimationFrame(size)).observe(document.documentElement, {
    attributes:true, attributeFilter:["lang"]
  });
  window.addEventListener("hashchange", () => {
    toggle(false);
    closePops();
  });
  const measure = new ResizeObserver(size);
  // Link offsets are local to nav. Moving the whole group doesn't require
  // remeasuring the active link every frame of the island transition.
  links.forEach(e => measure.observe(e));
  const couponMeasure = new ResizeObserver(positionGift);
  [root, gift, popup].forEach(e => couponMeasure.observe(e));
  new MutationObserver(size).observe(popup, {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  document.fonts.ready.then(() => {
    size();
    requestAnimationFrame(() => nav.classList.add("glider-ready"));
  });
  size();
})();
