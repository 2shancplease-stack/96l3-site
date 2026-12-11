(() => {
  const root = document.getElementById("island"),
    nav = root.querySelector("nav"),
    menu = root.querySelector(".island-menu");
  const small = matchMedia("(max-width: 979px)");
  const gift = document.getElementById("giftToggle"),
    popup = document.getElementById("giftCoupon");
  const currency = document.getElementById("currencyToggle"),
    options = document.getElementById("currencyMenu");
  function size() {
    const link = nav.querySelector("a.active");
    if (link && link.offsetWidth) {
      nav.style.setProperty("--x", link.offsetLeft + "px");
      nav.style.setProperty("--w", link.offsetWidth + "px");
    }
    if (!popup.hidden) {
      const b = gift.getBoundingClientRect(),
        middle = b.left + b.width / 2;
      const left = Math.max(
        12,
        Math.min(
          innerWidth - popup.offsetWidth - 12,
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
  function toggle(open) {
    root.classList.toggle("expanded", open);
    menu.setAttribute("aria-expanded", String(open));
    if (open) requestAnimationFrame(size);
  }
  function closePops() {
    if (!popup.hidden) document.getElementById("giftClose").click();
    options.classList.remove("open");
  }
  menu.addEventListener("click", () => {
    closePops();
    toggle(!root.classList.contains("expanded"));
    menu.focus({ preventScroll: true });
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
  function dock() {
    root.classList.toggle("compact", scrollY > 84);
  }
  window.addEventListener("scroll", dock, { passive: true });
  dock();
  small.addEventListener("change", () => toggle(false));
  window.addEventListener("resize", size);
  window.addEventListener("hashchange", () => {
    toggle(false);
    closePops();
  });
  const measure = new ResizeObserver(size);
  [root, nav, gift, popup].forEach((e) => measure.observe(e));
  new MutationObserver(size).observe(nav, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });
  new MutationObserver(size).observe(popup, {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  document.fonts.ready.then(size);
  size();
})();
