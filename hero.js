// Hero links use a larger, glass version of the five catalogue symbols.
(() => {
  const stage = document.querySelector(".hero-packs");
  if (!stage) return;
  const shapes = {
    plus: "M45 17H55Q59 17 59 21V41H79Q83 41 83 45V55Q83 59 79 59H59V79Q59 83 55 83H45Q41 83 41 79V59H21Q17 59 17 55V45Q17 41 21 41H41V21Q41 17 45 17Z",
    graphics: "M10 50Q50 -5 90 50Q50 105 10 50ZM20 50Q50 88 80 50Q50 12 20 50ZM36 50a14 14 0 1 0 28 0a14 14 0 1 0 -28 0",
    ultra: "M18 45L50 20 82 45V56L50 32 18 56ZM18 67L50 42 82 67V78L50 54 18 78Z",
    sens: "M47 13Q23 15 23 43H47ZM53 13V43H77Q77 15 53 13ZM23 49H77V60C77 96 23 96 23 60Z",
    bass: "M15 61V48A35 35 0 0 1 85 48V61Q85 69 75 70V48A25 25 0 1 0 25 48V70Q15 69 15 61ZM28 48Q28 44 32 44H36Q40 44 40 48V77Q40 81 36 81H32Q28 81 28 77ZM60 48Q60 44 64 44H68Q72 44 72 48V77Q72 81 68 81H64Q60 81 60 77Z",
  };
  function emblem(pack) {
    const prefix = 'hero-' + pack + '-';
    const paint = key => 'url(#' + prefix + key + ')';
    // Multiple reflective edges keep the keys crisp at any zoom.
    function ramp(id, colors, direction = 'x2="0.8" y2="1"') {
      return `<linearGradient id="${prefix + id}" ${direction}>${colors.map((color, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`
      ).join('')}</linearGradient>`;
    }
    const ink = 'var(--neon)', dark = 'var(--deep)', light = 'var(--ice)';
    const edge = [light, '#fff', ink, dark, ink, '#fff', light, ink, dark, '#fff'];
    const side = [dark, ink, '#f4feff', ink, dark, '#080d19', dark, ink, light, dark, ink];
    return `<svg viewBox="-4 -4 108 118" focusable="false" aria-hidden="true">
      <defs>
        ${ramp('side', side, 'x2="1" y2=".16"')}
        ${ramp('rim',edge)}
        ${ramp('face', [ink,dark,'#070917',dark,ink], 'x2=".42" y2="1.15"')}
        ${ramp('silver', ['#fff', light, '#fff', light, ink, light], 'x2=".38" y2="1"')}
        <radialGradient id="${prefix}glass" cx="47%" cy="37%" r="74%">
          <stop stop-color="${dark}"/><stop offset=".68" stop-color="${dark}" stop-opacity=".05"/>
          <stop offset="1" stop-color="${ink}" stop-opacity=".94"/>
        </radialGradient>
        <path id="${prefix}shape" fill-rule="evenodd" d="${shapes[pack]}"/>
      </defs>
      <g class="key-metal">
        <rect x="1" y="9" width="98" height="100" rx="23" fill="${paint('side')}" stroke="${paint('rim')}" stroke-width="1"/>
        <rect x="1" y="3" width="98" height="100" rx="23" fill="#060815" stroke="${paint('rim')}" stroke-width="1"/>
        <rect x="1" y="1" width="98" height="98" rx="22" fill="${paint('face')}" stroke="${paint('rim')}" stroke-width="2"/>
        <rect x="4" y="4" width="92" height="92" rx="19" fill="${paint('glass')}" stroke="${paint('rim')}" stroke-width="1.04"/>
        <path d="M5 61V23Q5 5 23 5H77Q88 5 92 14Q41 16 5 61" fill="white" opacity=".055"/>
        <path d="M6 22Q8 5 23 5H53M49 95H76Q92 95 95 80" fill="none" stroke="#fff" opacity=".65" stroke-width=".92"/>
        <g stroke-linejoin="round">
          <use href="#${prefix}shape" y="4.3" fill="#02030c" stroke="#030518" stroke-width="2.35"/>
          <use href="#${prefix}shape" y="2.65" fill="${paint('rim')}" stroke="${dark}" stroke-width="1"/>
          <use href="#${prefix}shape" fill="none" stroke="#05081d" stroke-width="1.9" opacity=".67"/>
          <use href="#${prefix}shape" fill="${paint('silver')}" stroke="#fff" stroke-width="1"/>
        </g>
      </g>
    </svg>`;
  }
  for (const link of stage.querySelectorAll("[data-hero-pack]")) {
    link.innerHTML = '<span class="key-float"><span class="key-face">' +
      emblem(link.dataset.heroPack) + '</span></span>';
  }
  // Pause the decorative animation once the user scrolls past the hero.
  new IntersectionObserver(([entry]) => {
    stage.classList.toggle('in-view', entry.isIntersecting);
  }).observe(stage);
})();
