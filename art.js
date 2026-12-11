/* Each pack has an embossed metal emblem drawn in the browser. */
window.packArt = (() => {
  let seq = 0;
  const marks = {
    standard: "M21 48h14v26H21zm22-14h14v40H43zm22-12h14v52H65z",
    plus: "M40 23h20v17h17v20H60v17H40V60H23V40h17z",
    ultra:
      "M19 48 50 21l31 27H62L50 38 38 48zm0 26 31-27 31 27H62L50 64 38 74z",
    graphics:
      "M12 50q38-55 76 0-38 55-76 0zm12 0q26 35 52 0-26-35-52 0zm13 0a13 13 0 1 0 26 0 13 13 0 1 0-26 0z",
    sens: "M46 15q-22 2-22 28h22zm8 0v28h22q0-26-22-28zM24 50h52v10c0 34-52 34-52 0z",
    bass: "M15 61V48a35 35 0 1 1 70 0v13H75V48a25 25 0 1 0-50 0v13zm-1-8h14v22H14zm58 0h14v22H72zM30 46h10v35H30zm30 0h10v35H60z",
    metro:
      "M32 17h36q10 0 10 10v32q0 11-11 11l9 12H64l-7-11H43l-7 11H24l9-12q-11 0-11-11V27q0-10 10-10zm-1 14v16h38V31zm0 27a4 4 0 1 0 8 0 4 4 0 0 0-8 0zm30 0a4 4 0 1 0 8 0 4 4 0 0 0-8 0z",
  };
  return (item) => {
    const k = item.id === "lifetime" ? "graphics" : item.id,
      t = "m" + ++seq,
      a = item.color;
    const g = (i, arr) =>
      '<linearGradient id="' +
      t +
      i +
      '" x1="20%" y1="0%" x2="78%" y2="100%">' +
      arr
        .map(
          (c, j) =>
            '<stop offset="' +
            (100 * j) / (arr.length - 1) +
            '%" stop-color="' +
            c +
            '"/>',
        )
        .join("") +
      "</linearGradient>";
    const plate = (x, y, n, r, col, stroke, width = 1) =>
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      n +
      '" height="' +
      n +
      '" rx="' +
      r +
      '" fill="' +
      col +
      '" stroke="' +
      stroke +
      '" stroke-width="' +
      width +
      '"/>';
    const fill = (i) => "url(#" + t + i + ")";
    let pins = "";
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7; i++)
        pins +=
          '<rect transform="rotate(' +
          j * 90 +
          ' 50 50)" x="' +
          (19 + i * 9.5) +
          '" y="-3" width="5.6" height="13" rx="1.7" fill="' +
          fill(0) +
          '"/>';
    return `<svg class="pack-art" aria-hidden="true" viewBox="-23 -18 146 146" xmlns="http://www.w3.org/2000/svg">
  <defs>${g(0, ["#f5fbff", "#6b89ac", "#15273d", "#829ebc", "#101927"])}${g(1, ["#fff", a, "#162439", a, "#e4faff"])}${g(2, ["#36536e", "#0f2039", "#081020"])}${g(3, ["#fff", "#e8faff", a, a])}
  <path id="${t}p" fill-rule="evenodd" d="${marks[k]}"/></defs>
  <g transform="translate(-8 25) matrix(.94 -.32 .24 .83 0 0)">
  ${k === "standard" || k === "plus" || k === "ultra" ? pins : ""}
  ${plate(0, 10, 100, 20, fill(0), "#060c14", 2)}
  ${plate(0, 5, 100, 20, "#14283d", a, 2)}
  ${plate(0, 0, 100, 20, fill(0), "#c4ddf8")}
  ${plate(3, 3, 94, 17, fill(2), fill(1), 2)}
  ${plate(8, 8, 84, 14, "none", a, 0.5)}
  <use href="#${t}p" y="5" fill="#030916" stroke="#010513" stroke-width="2"/>
  <use href="#${t}p" y="3" fill="${a}" opacity=".72"/>
  <use href="#${t}p" fill="${fill(3)}" stroke="#fff" stroke-width=".6"/>
  <path d="M8 45V22q0-14 14-14h57z" fill="#fff" opacity=".05"/>
  </g></svg>`;
  };
})();
