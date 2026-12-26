// The front card always represents the selected plan, even when the cards fan out.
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
  function stop(s) {
    for (const motion of s.motion) motion.cancel();
    s.motion = [];
  }
  function update(s) {
    const play = active(s);
    s.deck.classList.toggle("playing", play);
    if (!play) stop(s);
  }

  // Both slots keep their physical side. Change depth only while separated.
  function exchange(s) {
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
      ], {duration:490});
    });
    s.motion = frames;
    Promise.all(frames.map(f => f.finished)).then(() => {
      if (s.motion === frames) s.motion = [];
    }, () => { /* An interrupted transition is superseded by the latest selection. */ });
  }

  function sync() {
    const current = new Map(Array.from(document.querySelectorAll(".license-deck[data-scene]"), deck =>
      [deck.dataset.scene, deck]));
    for (const [key,s] of scenes) {
      if (current.get(key) === s.deck) continue;
      observer.unobserve(s.deck);
      stop(s);
      if (!current.has(key)) scenes.delete(key);
    }
    for (const [key,deck] of current) {
      const prev = scenes.get(key);
      if (prev?.deck === deck) continue;
      const s = {deck, visible:prev?.visible || false, motion:[]};
      scenes.set(key,s);
      observer.observe(deck);
      update(s);
      if (prev && prev.deck.dataset.variant !== deck.dataset.variant && deck.animate && active(s))
        exchange(s);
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
    }
  },true);
  window.licenseDecks = {sync};
})();
