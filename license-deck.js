// The carousel only changes visual depth. The plan buttons own the selection.
(() => {
  "use strict";
  const scenes = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const scene = scenes.get(target.dataset.scene);
      if (scene?.deck !== target) continue;
      scene.visible = isIntersecting;
      update(scene);
    }
  });
  const active = s => s.visible && !document.hidden && !reduced.matches &&
    s.deck.isConnected && !s.deck.closest("[hidden]");
  const front = s => s.slots.find(slot => slot.dataset.layer === "front").dataset.card;
  function show(s,id) {
    for (const slot of s.slots) slot.dataset.layer = slot.dataset.card === id ? "front" : "back";
  }
  function copyPose(s, source) {
    if (!source || s.deck.dataset.variant !== source.deck.dataset.variant) return;
    const matches = s.slots.map(slot => source.slots.find(other => other.dataset.card === slot.dataset.card));
    if (!matches.every(Boolean)) return;
    s.slots.forEach((slot,i) => {slot.dataset.side = matches[i].dataset.side});
    show(s,front(source));
  }
  function stop(s) {
    clearTimeout(s.timer);
    s.timer = null;
    for (const motion of s.motion) motion.cancel();
    s.motion = [];
  }
  function update(s) {
    const play = active(s);
    s.deck.classList.toggle("playing", play);
    if (!play) {
      stop(s);
      if (reduced.matches) show(s,s.deck.dataset.variant);
      return;
    }
    if (!s.deck.animate || s.timer !== null || s.motion.length) return;
    s.timer = setTimeout(() => {
      s.timer = null;
      if (!active(s)) return update(s);
      const next = s.slots.find(slot => slot.dataset.layer === "back");
      exchange(s,next.dataset.card,front(s),true);
    },s.deck.dataset.scene.endsWith("-temp") ? 4300 : 4050);
  }

  // Both slots keep their physical side. Change depth only while separated.
  function exchange(s,id,previous,automatic=false) {
    stop(s);
    show(s,id);
    if (!s.deck.animate || !active(s)) return;
    const swap = s.slots.some(slot => slot.dataset.layer === "back" && slot.dataset.card === previous);
    const frames = s.slots.map(slot => {
      const arriving = slot.dataset.layer === "front";
      const from = arriving ? "rear" : "front", to = arriving ? "front" : "rear";
      const pose = (name, zIndex) => ({
        transform: "var(--"+name+"-pose)", zIndex, opacity: name === "rear" ? .88 : 1
      });
      const start = arriving ? 1 : 2, end = arriving ? 2 : 1;
      // The preview may already be showing this side when the customer picks it.
      // Keep that card in place instead of jumping to the opposite stack first.
      if (!swap) {
        const rest = pose(to,end);
        const lift = arriving ? " translateY(-4%) scale(1.035)" : " translateY(-2%) scale(.97)";
        return slot.animate([
          {...rest, opacity:arriving && previous !== id ? .55 : rest.opacity},
          {...rest, transform:rest.transform + lift, offset:.42},
          rest
        ], {duration:355, easing:"ease-in-out"});
      }
      return slot.animate([
        { ...pose(from,start), offset:0, easing:"cubic-bezier(.36,.02,.22,1)" },
        { ...pose("open",start), offset:.46 },
        { ...pose("open",end), offset:.54, easing:"cubic-bezier(.34,0,.2,1)" },
        { ...pose(to,end), offset:1 }
      ], {duration:automatic ? 680 : 490});
    });
    s.motion = frames;
    Promise.all(frames.map(f => f.finished)).then(() => {
      if (s.motion !== frames) return;
      s.motion = [];
      update(s);
    }, () => { /* An interrupted transition is superseded by the latest selection. */ });
  }

  function sync() {
    const current = new Map(Array.from(document.querySelectorAll(".license-deck[data-scene]"), deck =>
      [deck.dataset.scene, deck]));
    for (const [key,s] of scenes) {
      if (current.get(key) === s.deck) continue;
      observer.unobserve(s.deck);
      stop(s);
      if (!current.has(key)) {
        scenes.delete(key);
        const shelf = scenes.get(key.replace(/^page-/, "shelf-"));
        if (shelf) copyPose(shelf,s);
      }
    }
    for (const [key,deck] of current) {
      const prev = scenes.get(key);
      if (prev?.deck === deck) {
        update(prev);
        continue;
      }
      const slots = [...deck.querySelectorAll(".pass-slot")];
      const s = {deck, slots, visible:prev?.visible || false, motion:[], timer:null};
      scenes.set(key,s);
      observer.observe(deck);
      if (prev && prev.deck.dataset.variant !== deck.dataset.variant) {
        exchange(s,deck.dataset.variant,front(prev));
      } else {
        copyPose(s,prev || scenes.get(key.replace(/^page-/, "shelf-")));
      }
      update(s);
    }
  }
  const refresh = () => scenes.forEach(update);
  document.addEventListener("visibilitychange",refresh);
  reduced.addEventListener("change",refresh);

  // Horizontal swipes use the existing plan buttons or links. Leave scrolling native.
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
    const options = [...owner.querySelectorAll(".license-options > *")];
    const current = options.findIndex(item => item.matches('[aria-current="page"],[aria-pressed="true"]'));
    if (current < 0 || options.length < 2) return;
    skipClick = d.deck.closest("a");
    options[(current + (dx < 0 ? 1 : -1) + options.length) % options.length].click();
  });
  document.addEventListener("click", e=>{
    if (skipClick && e.isTrusted && e.detail && skipClick.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      skipClick = null;
      return;
    }
    // Re-selecting the current plan doesn't re-render the shelf or change the hash.
    const current = e.target.closest('.license-options > [aria-current="page"],.license-options > [aria-pressed="true"]');
    if (!current || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const deck = current.closest("[data-family]").querySelector(".license-deck");
    const s = scenes.get(deck.dataset.scene);
    if (s?.deck === deck && active(s)) exchange(s,deck.dataset.variant,front(s));
  },true);
  window.licenseDecks = {sync};
})();
