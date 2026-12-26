// The art can change sides on its own. Only explicit plan controls change the order.
(() => {
  "use strict";
  const scenes = new Map(), paused = new Set();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const scene = scenes.get(target.dataset.scene);
      if (scene?.deck !== target) continue;
      scene.visible = isIntersecting;
      schedule(scene);
    }
  });
  const active = s => s.visible && !document.hidden && !reduced.matches &&
    !paused.has(s.family) && s.deck.isConnected;
  function settle(s) {
    for (const motion of s.motion) motion.cancel();
    s.motion = [];
    if (s.restore) {
      s.restore();
      s.restore = null;
    }
  }
  function schedule(s) {
    clearTimeout(s.timer);
    const play = active(s);
    s.deck.classList.toggle("playing", play);
    const stopped = paused.has(s.family);
    const en = document.documentElement.lang === "en";
    s.toggle.hidden = reduced.matches;
    s.toggle.dataset.paused = String(stopped);
    s.toggle.title = stopped ? (en ? "Play animation" : "Продолжить анимацию")
      : (en ? "Pause animation" : "Приостановить анимацию");
    s.toggle.setAttribute("aria-label", s.toggle.title);
    if (!play) return settle(s);
    if (!s.deck.animate || s.motion.length) return;
    s.timer = setTimeout(() => {
      if (!active(s)) return;
      const front = s.deck.querySelector('[data-layer="front"]');
      const back = s.deck.querySelector('[data-layer="back"]');
      front.dataset.layer = "back";
      back.dataset.layer = "front";
      exchange(s, false);
    }, s.family === "perm" ? 4150 : 4900);
  }

  // The paths stay on opposite sides. Swap z-order only in the open pose.
  function exchange(s, manual) {
    clearTimeout(s.timer);
    if (!s.deck.animate || reduced.matches || document.hidden || paused.has(s.family))
      return schedule(s);
    const frames = Array.from(s.deck.querySelectorAll(".pass-slot"), slot => {
      const arriving = slot.dataset.layer === "front";
      const from = arriving ? "rear" : "front", to = arriving ? "front" : "rear";
      const pose = (name, zIndex) => ({
        transform: "var(--"+name+"-pose)", zIndex, opacity: name === "rear" ? .88 : 1
      });
      const start = arriving ? 1 : 2, end = arriving ? 2 : 1;
      return slot.animate([
        { ...pose(from,start), offset:0, easing:"cubic-bezier(.36,.02,.22,1)" },
        { ...pose("open",start), offset:.46 },
        { ...pose("open",end), offset:.54, easing:"cubic-bezier(.34,0,.2,1)" },
        { ...pose(to,end), offset:1 }
      ], {duration:manual ? 490 : 780});
    });
    s.motion = frames;
    Promise.all(frames.map(f => f.finished)).then(() => {
      if (s.motion !== frames || !s.deck.isConnected) return;
      settle(s);
      schedule(s);
    }, () => { /* An interrupted transition is superseded by the latest selection. */ });
  }

  function copyPose(deck, source) {
    if (!source || deck.dataset.variant !== source.dataset.variant) return;
    for (const face of [".pass-main", ".pass-foil"]) {
      const target = deck.querySelector(face).parentElement;
      const slot = source.querySelector(face)?.parentElement;
      if (!slot) continue;
      target.dataset.layer = slot.dataset.layer;
      target.dataset.side = slot.dataset.side;
    }
  }
  function sync() {
    const current = new Map(Array.from(document.querySelectorAll(".license-deck[data-scene]"), deck =>
      [deck.dataset.scene, deck]));
    for (const [key, s] of scenes) {
      if (current.get(key) === s.deck) continue;
      clearTimeout(s.timer);
      settle(s);
      observer.unobserve(s.deck);
      if (!current.has(key)) {
        scenes.delete(key);
        const shelf = current.get("shelf-"+s.family);
        if (key.startsWith("page-") && shelf) copyPose(shelf,s.deck);
      }
    }
    for (const [key,deck] of current) {
      const prev = scenes.get(key);
      if (prev?.deck === deck) continue;
      const owner = deck.closest("[data-family]");
      const s = {deck, family:owner.dataset.family, toggle:owner.querySelector("[data-pause-deck]"),
        visible:prev?.visible || false, motion:[]};
      scenes.set(key,s);
      observer.observe(deck);
      const old = prev?.deck.querySelector('[data-layer="front"]');
      const changed = old && deck.dataset.variant !== prev.deck.dataset.variant;
      const main = deck.querySelector(".pass-main").parentElement;
      const foil = deck.querySelector(".pass-foil").parentElement;
      if (changed && deck.animate && active(s) && !owner.closest("[hidden]")) {
        // The fresh term comes from behind the previous physical card.
        foil.dataset.side = old.dataset.side;
        main.dataset.side = old.dataset.side === "left" ? "right" : "left";
        const reverse = foil.firstElementChild;
        foil.replaceChildren(old.firstElementChild.cloneNode(true));
        s.restore = () => foil.replaceChildren(reverse);
        exchange(s,true);
      } else {
        if (prev) copyPose(deck,prev.deck);
        else if (key.startsWith("page-")) {
          const shelf = scenes.get("shelf-"+s.family);
          if (shelf) {
            settle(shelf);
            copyPose(deck,shelf.deck);
          }
        }
        schedule(s);
      }
    }
  }
  const reschedule = () => scenes.forEach(schedule);
  document.addEventListener("visibilitychange",reschedule);
  reduced.addEventListener("change",reschedule);
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-pause-deck]");
    if (!button) return;
    const family = button.closest("[data-family]").dataset.family;
    if (paused.has(family)) paused.delete(family);
    else paused.add(family);
    for (const s of scenes.values()) if (s.family === family) schedule(s);
  });
  // Keep the vertical scroll gesture native. A horizontal drag acts like the arrows.
  let drag, skipClick;
  document.addEventListener("pointerdown",e=>{
    drag = null;
    skipClick = null;
    const deck = e.target.closest(".license-deck");
    if (deck && e.isPrimary && e.button === 0)
      drag = {deck,x:e.clientX,y:e.clientY,id:e.pointerId};
  }, {passive:true});
  document.addEventListener("dragstart",e=>{
    if (e.target.closest(".license-art-link,.license-deck")) e.preventDefault();
  });
  document.addEventListener("pointercancel",()=>{drag=null});
  document.addEventListener("pointerup",e=>{
    const d = drag;
    drag = null;
    if (!d || e.pointerId !== d.id || !d.deck.isConnected) return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if (Math.abs(dx)<32 || Math.abs(dx)<Math.abs(dy)*1.4) return;
    const owner = d.deck.closest("[data-family]");
    skipClick = d.deck.closest("a");
    owner.querySelector('[data-turn="'+(dx<0?1:-1)+'"]').click();
  });
  document.addEventListener("click", e=>{
    if (skipClick && e.isTrusted && e.detail && skipClick.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      skipClick = null;
    }
  },true);
  window.licenseDecks = {sync};
})();
