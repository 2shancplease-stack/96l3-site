/* Procedural PC case. All geometry and shaders are local. */
(() => {
  "use strict";
  const stage = document.getElementById("heroRig"),
    canvas = document.getElementById("rigView");
  const preview = stage.querySelector("img");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  function initialise() {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const vertex = `#version 300 es
precision highp float;
in vec3 position, normal, color;
in vec2 uv;
in float material;
uniform vec3 camera;
out vec3 p,n,albedo;
out vec2 st;
flat out int kind;
void main(){
 vec3 back=normalize(camera);
 vec3 right=normalize(cross(vec3(0.,1.,0.),back)), up=cross(back,right);
 vec3 v=position-camera;
 float d=-dot(v,back);
 gl_Position=vec4(4.75*dot(v,right),4.75*(dot(v,up)+.225),1.7*d-21.,d);
 p=position;n=normal;albedo=color;st=uv;kind=int(material+.1);
}`;
    const fragment = `#version 300 es
precision highp float;
in vec3 p,n,albedo;
in vec2 st;
flat in int kind;
uniform vec3 camera;
uniform float time, power;
uniform sampler2D typeface;
out vec4 outColor;
float band(float x,float mid,float width){return 1.-smoothstep(width,width+max(.001,fwidth(x)),abs(x-mid));}
float peak(float d,float k){return exp(-abs(d)*k);}
vec3 ice=vec3(.29,.62,1.);
vec3 led=vec3(.77,.94,1.);
vec3 fan(vec2 xy){
 float r=length(xy),a=atan(xy.y,xy.x);
 vec3 base=vec3(.031,.053,.088);
 float gleam=.5+.5*cos(a*2.-.8);
 vec3 blade=vec3(.068,.133,.237);
 float spin=fract((a+.86*r*r-time)*1.432395);
 float f=smoothstep(.02,.07,spin)*(1.-smoothstep(.88,.97,spin));
 blade*=.68+.54*sin(3.14*spin);
 blade+=ice*(.34*pow(spin,5.)+.16*gleam+.29*pow(r,4.));
 vec3 c=mix(base,blade,f*(1.-smoothstep(.755,.79,r)));
 c+=ice*(.36*peak(r-.805,10.)+.105*peak(r-.34,16.));
 c+=ice*.38*band(r,.794,.008);
 c+=vec3(.12,.22,.35)*band(r,.924,.006);
 c=mix(c,mix(ice,led,.37+gleam*.58),band(r,.85,.042));
 c+=vec3(.28,.5,.75)*band(r,.863,.012);
 c+=ice*.33*peak(r-.85,14.);
 c=mix(c,vec3(.04,.068,.115)+vec3(.12,.16,.22)*gleam*(.35+.65*r/.30),1.-smoothstep(.268,.275,r));
 c+=vec3(.2,.36,.52)*band(r,.253,.006)+ice*.26*band(r,.285,.007);
 c+=led*.64*(band(xy.y+.31*xy.x,0.,.019)+band(xy.y+.31*xy.x,.06,.008))*(1.-smoothstep(.068,.115,abs(xy.x)));
 return c;
}
void main(){
 vec3 N=normalize(n),V=normalize(camera-p),R=reflect(-V,N);
 float sky=.5+.5*N.y;
 float edge=pow(1.-abs(dot(N,V)),3.);
 vec3 col=albedo;
 float opacity=1.;
 if(kind==1){col=mix(vec3(.10,.122,.16)+.035*albedo,albedo,power);}
 else if(kind==2){
   vec3 motor=fan(st*2.-1.);
   float dark=dot(motor,vec3(.18,.62,.20));
   col=mix(vec3(.024,.03,.046)+vec3(.24,.25,.29)*dark,motor,power);
 }
 else if(kind==3){
   float x=R.x+R.y*.44;
   float strip=smoothstep(.13,.14,x)*(1.-smoothstep(.14,.46,x));
   float reflected=peak(R.y+.43,6.)+peak(R.y-.5,15.);
   float gloss=pow(.5+.5*sin(p.x*1.6+p.z*2.7+.3),4.);
   col=vec3(.065,.128,.213)+vec3(.5,.67,.85)*(strip+.18*reflected+.42*gloss);
   opacity=.095+.18*strip+.09*gloss+edge*.38;
 }else if(kind==4){
   vec4 glyph=texture(typeface,st);
   if(glyph.a<.42)discard;
   col=glyph.rgb*albedo*mix(.48,1.,power);
 }else{
   vec3 L=normalize(vec3(-.5,.9,.42));
   float shade=.29+.40*sky+.46*max(dot(N,L),0.)+.19*max(N.x,0.);
   col=albedo*shade;
   float gloss=peak(R.y-.68,16.)+.68*peak(R.x+.76,23.)+.5*peak(R.y+.45,28.);
   float glint=pow(max(0.,dot(R,normalize(vec3(.58,.68,-.52)))),14.);
   col+=vec3(.115,.157,.21)*(gloss+.67*edge+glint);
   float trim=peak(p.y-1.81,5.)+peak(p.y+1.31,7.)+.6*peak(p.x-1.75,4.)+peak(p.x+1.8,4.);
   col+=ice*.163*power*trim*(1.-smoothstep(1.0,1.14,abs(p.z)))*(1.-smoothstep(2.,2.15,abs(p.x)));
   col+=vec3(.15,.23,.33)*power*peak(length(p.xy-vec2(-.61,.80))-.38,7.)*(1.-smoothstep(-.4,.15,p.z));
   if(kind==5){
    vec2 grid=fract(st)-.5;
    float grille=1.-smoothstep(.24,.24+max(.04,fwidth(st.x)*.52),length(grid));grille=mix(grille,.38,smoothstep(.22,.96,max(fwidth(st.x),fwidth(st.y))));
    col=mix(col,vec3(.014,.023,.04),grille*.96);
   }
 }
 outColor=vec4(col,opacity);
}`;
    const program = gl.createProgram();
    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER, vertex);
    shader(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const camera = gl.getUniformLocation(program, "camera"),
      time = gl.getUniformLocation(program, "time"),
      power = gl.getUniformLocation(program, "power");
    const atlas = document.createElement("canvas");
    atlas.width = 1024;
    atlas.height = 512;
    const pen = atlas.getContext("2d");
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    function lettering(row, text, size) {
      pen.font = "900 " + size + "px Inter,Arial,sans-serif";
      pen.fillStyle = "#f1f8ff";
      const span = pen.measureText(text).width;
      pen.fillText(text, 512, 128 + row * 256);
      if (!row) {
        pen.fillStyle = "#ff3859";
        pen.beginPath();
        pen.arc(524 + span * 0.5, 181, 20, 0, Math.PI * 2);
        pen.fill();
      }
    }
    lettering(0, "96L3", 220);
    lettering(1, "GEFORCE RTX", 126);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
    const verts = [],
      TAU = Math.PI * 2,
      xAxis = [1, 0, 0],
      yAxis = [0, 1, 0],
      zAxis = [0, 0, 1],
      toward = [0, 0, -1];
    const black = [0.041, 0.055, 0.079],
      frame = [0.072, 0.09, 0.127],
      steel = [0.135, 0.17, 0.22],
      light = [0.29, 0.35, 0.43],
      chrome = [0.45, 0.54, 0.67],
      carbon = [0.025, 0.035, 0.047],
      ice = [0.56, 0.81, 1],
      frost = [0.78, 0.93, 1],
      blue = [0.12, 0.43, 0.96],
      red = [1, 0.14, 0.24],
      white = [1, 1, 1];
    const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f];
    const sub = (a, b) => add(a, b, -1);
    const cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
    const unit = (a) => a.map((v) => v / (Math.hypot(...a) || 1));
    const at = (c, x, u, y, v) => add(add(c, x, u), y, v);
    function vertexData(a, n, c, kind, u = 0, v = 0) {
      verts.push(...a, ...n, ...c, u, v, kind);
    }
    function quad(a, b, c, d, normal, color, type = 0, uv = [0, 0, 1, 1]) {
      const [u, v, s, t] = uv;
      vertexData(a, normal, color, type, u, v);
      vertexData(b, normal, color, type, s, v);
      vertexData(c, normal, color, type, s, t);
      vertexData(a, normal, color, type, u, v);
      vertexData(c, normal, color, type, s, t);
      vertexData(d, normal, color, type, u, t);
    }
    function plane(center, U, V, w, h, color, type = 0, uv) {
      const point = (i, j) => at(center, U, i * w * 0.5, V, j * h * 0.5);
      quad(point(-1, -1), point(1, -1), point(1, 1), point(-1, 1), cross(U, V), color, type, uv);
    }
    function box(x, y, z, w, h, d, c = black, type = 0) {
      const X = w * 0.5,
        Y = h * 0.5,
        Z = d * 0.5;
      plane([x, y, z + Z], xAxis, yAxis, w, h, c, type);
      plane([x, y, z - Z], [-1, 0, 0], yAxis, w, h, c, type);
      plane([x + X, y, z], toward, yAxis, d, h, c, type);
      plane([x - X, y, z], zAxis, yAxis, d, h, c, type);
      plane([x, y + Y, z], xAxis, toward, w, d, c, type);
      plane([x, y - Y, z], xAxis, zAxis, w, d, c, type);
    }
    function disk(center, U, V, radius, c, type = 0, inner = 0, count = 52) {
      const N = cross(U, V);
      let a = add(center, U, radius),
        b = add(center, U, inner);
      for (let i = 1; i <= count; i++) {
        const k = (i * TAU) / count,
          radial = add(
            U.map((v) => v * Math.cos(k)),
            V,
            Math.sin(k),
          );
        const u = add(center, radial, radius),
          v = add(center, radial, inner);
        quad(a, u, v, b, N, c, type);
        a = u;
        b = v;
      }
    }
    function screw(pos, U = xAxis, V = yAxis, r = 0.033) {
      disk(pos, U, V, r, light, 0, 0, 12);
      disk(add(pos, cross(U, V), 0.002), U, V, r * 0.58, black, 0, 0, 6);
    }
    function wire(points, r, c = black, steps = 24) {
      const [a, b, d, e] = points;
      let last, prev;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps,
          s = 1 - t;
        const pos = a.map(
          (v, k) => s * s * s * v + 3 * t * s * s * b[k] + 3 * t * t * s * d[k] + t * t * t * e[k],
        );
        const dir = unit(
          a.map((v, k) => s * s * (b[k] - v) + 2 * t * s * (d[k] - b[k]) + t * t * (e[k] - d[k])),
        );
        const left = unit(cross(dir, prev || zAxis)),
          axis = unit(cross(left, dir));
        prev = axis;
        const ring = [];
        for (let j = 0; j <= 10; j++) {
          const k = (j * TAU) / 10;
          const norm = add(
            left.map((v) => v * Math.cos(k)),
            axis,
            Math.sin(k),
          );
          ring.push([add(pos, norm, r), norm]);
          if (i && j)
            for (const v of [last[j - 1], ring[j], last[j], last[j - 1], ring[j - 1], ring[j]])
              vertexData(v[0], v[1], c, 0);
        }
        last = ring;
      }
    }
    function label(p, U, V, w, h, row = 0, c = white) {
      plane(p, U, V, w, h, c, 4, [0, (row + 1) / 2, 1, row / 2]);
    }
    // Frame, side rails and rubber feet.
    box(0, 0, -1.12, 4.27, 4.38, 0.13, frame);
    box(-2.086, 0, 0, 0.115, 4.41, 2.25, black);
    box(0, 2.16, 0, 4.31, 0.13, 2.36, frame);
    box(0, -2.14, 0, 4.3, 0.14, 2.36, black);
    for (const x of [-1.77, 1.77])
      for (const z of [-0.9, 0.9]) {
        box(x, -2.257, z, 0.51, 0.155, 0.38, steel);
        box(x, -2.35, z, 0.445, 0.07, 0.34, carbon);
      }
    for (const x of [-2.08, 2.08]) {
      box(x, 0, 1.123, 0.128, 4.35, 0.105, black);
      box(x + 0.049, 0, 1.178, 0.01, 4.32, 0.009, steel);
    }
    for (const y of [2.209, -2.18]) box(0, y, 1.181, 4.285, 0.017, 0.017, light);
    for (const x of [-2.048, 2.035]) for (const y of [2.145, -2.14]) screw([x, y, 1.19]);
    // Top grille, switches, ports
    plane([-0.12, 2.228, 0], xAxis, toward, 3.54, 2.04, steel, 5, [0, 0, 56, 31]);

    for (const z of [-0.92, 0.92]) box(0, 2.232, z, 3.65, 0.01, 0.025, light);
    disk([1.907, 2.24, 0.705], xAxis, toward, 0.116, ice, 1, 0.096);
    disk([1.907, 2.24, 0.705], xAxis, toward, 0.095, black);
    for (const z of [0.32, 0.03, -0.52]) {
      box(1.91, 2.235, z, 0.101, 0.017, 0.22, carbon);
      box(1.93, 2.248, z, 0.026, 0.008, 0.18, z === -0.52 ? black : blue, 1);
    }
    for (const z of [-0.24, -0.78]) disk([1.91, 2.24, z], xAxis, toward, 0.06, carbon);
    // Front intake and side vents
    box(1.892, 0, 0, 0.13, 4.17, 2.16, black);
    for (const z of [-1.099, 1.099]) {
      box(2.033, 0, z, 0.255, 4.43, 0.123, frame);
      box(2.149, 0, z, 0.036, 4.44, 0.036, steel);
    }
    for (let j = 0; j < 68; j++) box(1.93, -2.04 + 0.061 * j, 1.168, 0.147, 0.024, 0.021, carbon);
    for (const z of [-0.91, 0.91]) {
      box(2.075, 0, z, 0.115, 4.22, 0.136, carbon);
      for (let j = 0; j < 55; j++) box(2.139, -2.04 + 0.076 * j, z, 0.012, 0.021, 0.111, steel);
    }
    for (const y of [1.32, 0.035, -1.25]) {
      box(1.99, y, 0, 0.14, 1.28, 1.3, frame);
      plane([2.075, y, 0], toward, yAxis, 1.34, 1.34, white, 2);
      for (const a of [-0.56, 0.56])
        for (const b of [-0.56, 0.56]) screw([2.09, y + a, b], toward, yAxis, 0.026);
    }
    for (const z of [-0.763, 0.763]) {
      box(2.13, 0.032, z, 0.04, 3.94, 0.075, frame);
      box(2.153, 0.032, z, 0.016, 3.935, 0.018, steel);
    }
    box(2.08, -2.013, 0, 0.145, 0.32, 1.65, black);
    label([2.158, -2.011, 0], toward, yAxis, 1.12, 0.176);
    box(2.11, 2.063, 0, 0.103, 0.188, 2.17, frame);
    box(2.17, 2.172, 0, 0.012, 0.021, 2.27, light);
    box(2.164, -2.164, 0, 0.015, 0.013, 2.252, steel);
    // Inside: power supply, backplane and case lights
    box(-0.074, -1.749, 0, 3.84, 0.723, 2.18, frame);
    box(-0.074, -1.395, 0, 3.85, 0.055, 2.19, black);
    box(-0.074, -1.379, 1.092, 3.82, 0.029, 0.012, blue, 1);
    box(-0.074, -1.374, 1.102, 3.82, 0.011, 0.013, ice, 1);
    plane([0.792, -1.778, 1.096], xAxis, yAxis, 1.87, 0.461, steel, 5, [0, 0, 36, 9]);
    label([-1.203, -1.764, 1.101], xAxis, yAxis, 1.53, 0.27, 0, [0.76, 0.86, 1]);
    for (let i = 0; i < 3; i++)
      box(-0.326 + i * 0.042, -1.77, 1.105, 0.019, 0.212, 0.012, i === 0 ? red : steel, 1);
    for (const x of [-1.89, 1.75])
      for (const y of [-1.51, -2.017]) screw([x, y, 1.1], xAxis, yAxis, 0.021);
    box(1.213, 0.292, -0.972, 1.134, 3.49, 0.14, frame);
    plane([1.322, 0.256, -0.891], xAxis, yAxis, 0.583, 2.875, steel, 5, [0, 0, 11, 45]);
    for (let i = 0; i < 3; i++) {
      box(0.852, 1.24 - i * 1.04, -0.824, 0.28, 0.634, 0.093, carbon);
      for (let j = 0; j < 6; j++)
        box(0.852, 1.107 - i * 1.04 + 0.052 * j, -0.767, 0.225, 0.02, 0.036, frame);
    }
    box(-0.635, 0.274, -0.899, 2.676, 3.21, 0.102, black);
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 12; j++) {
        if ((i * 13 + j * 3) % 7 > 2) continue;
        box(
          -1.875 + 0.229 * i,
          -1.178 + 0.24 * j,
          -0.836,
          0.068,
          0.093,
          0.047,
          (i + j) % 3 === 0 ? steel : frame,
        );
      }
    for (let i = 0; i < 8; i++) {
      box(-1.57 + i * 0.135, 1.598, -0.72, 0.114, 0.26, 0.177, steel);
      box(-1.57 + i * 0.135, 1.598, -0.622, 0.042, 0.26, 0.04, black);
    }
    for (let i = 0; i < 7; i++) box(-1.38, 0.545 + i * 0.125, -0.679, 0.302, 0.099, 0.272, frame);
    box(-1.759, 0.789, -0.62, 0.373, 1.67, 0.445, steel);
    for (let i = 0; i < 16; i++) box(-1.753, 0.215 + 0.077 * i, -0.387, 0.335, 0.04, 0.021, black);
    for (let i = 0; i < 3; i++) {
      box(-0.701, -0.063 - i * 0.522, -0.742, 1.76, 0.225, 0.25, frame);
      box(-0.701, -0.03 - i * 0.522, -0.597, 1.7, 0.032, 0.04, light);
    }
    // DIMMs
    for (let i = 0; i < 4; i++) {
      let x = 0.038 + i * 0.159;
      box(x, 0.88, -0.73, 0.131, 1.46, 0.21, black);
      box(x, 0.88, -0.56, 0.102, 1.255, 0.16, steel);
      box(x, 0.88, -0.463, 0.086, 1.22, 0.042, i % 2 ? ice : blue, 1);
      box(x, 0.88, -0.438, 0.04, 1.19, 0.01, i % 2 ? frost : ice, 1);
      for (const y of [0.302, 1.46]) box(x, y, -0.436, 0.12, 0.064, 0.045, frame);
    }
    // Liquid cooler
    for (let i = 0; i < 9; i++)
      disk([-0.67, 0.833, -0.674 + i * 0.045], xAxis, yAxis, 0.457, i % 3 === 0 ? steel : frame);
    disk([-0.67, 0.833, -0.295], xAxis, yAxis, 0.444, chrome);
    disk([-0.67, 0.833, -0.288], xAxis, yAxis, 0.429, black);
    disk([-0.67, 0.833, -0.282], xAxis, yAxis, 0.398, ice, 1);
    disk([-0.67, 0.833, -0.275], xAxis, yAxis, 0.38, frost, 1);
    disk([-0.67, 0.833, -0.271], xAxis, yAxis, 0.359, carbon);
    disk([-0.67, 0.833, -0.266], xAxis, yAxis, 0.325, steel, 0, 0.314);
    label([-0.67, 0.833, -0.247], xAxis, yAxis, 0.901, 0.207);
    for (let i = 0; i < 2; i++) {
      wire(
        [
          [-0.81 + i * 0.176, 1.11, -0.37],
          [-1.42 + i * 0.18, 1.76, 0.78],
          [0.95 + i * 0.2, 0.75, 0.66],
          [1.09 + i * 0.21, 1.901, 0.356],
        ],
        0.059,
        black,
        38,
      );
      box(1.09 + i * 0.21, 1.768, 0.356, 0.16, 0.265, 0.165, steel);
    }
    // Rear exhaust and top radiator
    box(-1.94, 0.997, 0.253, 0.142, 1.374, 1.39, frame);
    plane([-1.851, 0.997, 0.253], toward, yAxis, 1.39, 1.39, ice, 2);
    for (const a of [-0.6, 0.6])
      for (const b of [-0.6, 0.6]) screw([-1.835, 0.997 + a, 0.253 + b], toward, yAxis, 0.026);
    box(-0.093, 1.982, 0.075, 3.802, 0.237, 1.862, black);
    for (let j = 0; j < 3; j++) {
      let x = -1.362 + j * 1.264;
      box(x, 1.824, 0.144, 1.235, 0.195, 1.507, frame);
      box(x, 1.819, 0.915, 1.083, 0.058, 0.033, blue, 1);
      box(x, 1.822, 0.934, 1.035, 0.029, 0.01, ice, 1);
      for (const k of [-0.566, 0.566]) screw([x + k, 1.824, 0.921], xAxis, yAxis, 0.022);
    }
    for (let i = 0; i < 77; i++) box(-1.942 + i * 0.048, 1.981, 1.014, 0.016, 0.139, 0.034, steel);
    // Graphics card
    box(-0.239, -0.593, 0.044, 3.408, 0.524, 1.413, carbon);
    box(-0.235, -0.294, 0.047, 3.437, 0.072, 1.473, steel);
    box(-0.235, -0.242, 0.047, 3.388, 0.023, 1.41, black);
    for (let i = 0; i < 50; i++) box(-1.856 + i * 0.065, -0.208, 0.334, 0.022, 0.03, 0.69, frame);
    for (let j = 0; j < 3; j++) {
      let x = -1.349 + 1.12 * j;
      box(x, -0.56, 0.756, 1.026, 0.452, 0.093, frame);
      for (let i = 0; i < 21; i++)
        box(x - 0.458 + 0.045 * i, -0.56, 0.825, 0.014, 0.401, 0.054, light);
    }
    box(-0.283, -0.811, 0.85, 3.352, 0.08, 0.096, steel);
    box(-0.272, -0.349, 0.85, 3.37, 0.065, 0.09, steel);
    box(-0.593, -0.568, 0.888, 1.762, 0.396, 0.083, black);
    box(-0.59, -0.41, 0.94, 1.714, 0.015, 0.018, ice, 1);
    label([-0.594, -0.571, 0.937], xAxis, yAxis, 1.484, 0.284, 1);
    for (let j = 0; j < 3; j++)
      box(1.166 + j * 0.075, -0.587, 0.887, 0.044, 0.276, 0.063, j === 2 ? red : chrome, 1);
    for (let j = 0; j < 8; j++) {
      const x = 0.445 + j * 0.051;
      wire(
        [
          [x, -0.375, 0.804],
          [x, -0.16, 1.23],
          [x + 0.31, -1.28, 1.156],
          [x + 0.312, -1.41, 0.576],
        ],
        0.025,
        j % 3 === 0 ? steel : black,
      );
    }
    box(0.637, -0.356, 0.876, 0.473, 0.167, 0.195, carbon);
    for (let j = 0; j < 7; j++) box(-1.854, -0.047 - 0.199 * j, 0.066, 0.147, 0.117, 1.523, frame);
    // Cold plate standoffs, mounting tabs and brushed dial marks.
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const x = -0.67 + sx * 0.473,
          y = 0.833 + sy * 0.466;
        const axis = unit([sx, sy, 0]),
          side = cross(zAxis, axis);
        box(x, y, -0.641, 0.106, 0.106, 0.336, black);
        plane([x - 0.09 * sx, y - 0.09 * sy, -0.465], axis, side, 0.39, 0.142, steel);
        plane([x - 0.095 * sx, y - 0.095 * sy, -0.46], axis, side, 0.122, 0.036, frame);
        disk([x, y, -0.455], xAxis, yAxis, 0.091, frame, 0, 0, 8);
        screw([x, y, -0.443], xAxis, yAxis, 0.066);
      }
    for (let j = 0; j < 24; j++) {
      const a = (j * TAU) / 24;
      const axis = [Math.cos(a), Math.sin(a), 0];
      plane(
        add([-0.67, 0.833, -0.264], axis, 0.294),
        axis,
        cross(zAxis, axis),
        j % 3 ? 0.017 : 0.036,
        0.008,
        j % 3 ? steel : light,
      );
    }
    // DIMM latch slots and chamfered trim across each light diffuser.
    for (let j = 0; j < 4; j++) {
      const x = 0.038 + j * 0.159;
      for (const y of [0.302, 1.46]) {
        plane([x, y, -0.411], xAxis, yAxis, 0.084, 0.017, light);
        box(x, y < 1 ? 0.211 : 1.55, -0.599, 0.119, 0.089, 0.133, steel);
      }
      const axis = [0.947, 0.321, 0],
        side = yAxis;
      plane([x, 0.813, -0.423], axis, side, 0.132, 0.18, frame);
      for (const offset of [-0.072, 0.072])
        plane([x, 0.813 + offset, -0.419], axis, side, 0.123, 0.009, light);
      for (let k = -1; k <= 1; k++)
        plane([x, 0.813 + k * 0.032, -0.418], axis, side, 0.046, 0.014, k ? steel : chrome);
    }
    // GPU shroud fasteners, metallic fascia and a comb on the power leads.
    for (const x of [-1.416, 0.227])
      for (const y of [-0.714, -0.451]) screw([x, y, 0.934], xAxis, yAxis, 0.03);
    for (const y of [-0.811, -0.349]) plane([-0.277, y, 0.902], xAxis, yAxis, 3.319, 0.012, light);
    box(0.812, -0.874, 1.076, 0.466, 0.079, 0.095, frame);
    plane([0.812, -0.876, 1.126], xAxis, yAxis, 0.423, 0.013, light);

    const solid = verts.length / 12;
    // Clear side and front. The reflections follow the eye.
    plane([0, 0, 1.195], xAxis, yAxis, 4.246, 4.356, white, 3);
    plane([2.171, 0.029, 0], toward, yAxis, 2.204, 4.279, white, 3);
    const size = verts.length / 12;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    verts.length = 0;
    for (const [name, count, offset] of [
      ["position", 3, 0],
      ["normal", 3, 3],
      ["color", 3, 6],
      ["uv", 2, 9],
      ["material", 1, 11],
    ]) {
      const i = gl.getAttribLocation(program, name);
      gl.vertexAttribPointer(i, count, gl.FLOAT, false, 48, offset * 4);
      gl.enableVertexAttribArray(i);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const degrees = Math.PI / 180;
    let pending = null;
    function draw({ yaw, pitch, light }, t) {
      const a = yaw * degrees,
        b = pitch * degrees,
        dist = 15.45;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(
        camera,
        dist * Math.sin(a) * Math.cos(b),
        dist * Math.sin(b),
        dist * Math.cos(a) * Math.cos(b),
      );
      gl.uniform1f(power, light);
      gl.uniform1f(time, t);
      gl.drawArrays(gl.TRIANGLES, 0, solid);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, solid, size - solid);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      // Do not queue obsolete poses on a busy GPU.
      pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    }
    draw.busy = () => {
      if (!pending) return false;
      if (gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(pending);
      pending = null;
      return false;
    };
    return draw;
  }
  function controls() {
    const rect = (x1, y1, x2, y2, z) => [
      [x1, y1, z],
      [x2, y1, z],
      [x2, y2, z],
      [x1, y2, z],
    ];
    const parts = [
      {
        id: "CPU",
        tag: [105, 255],
        pin: [-1.03, 0.86, -0.247],
        face: Array.from({ length: 40 }, (_, i) => {
          const a = (i * Math.PI) / 20;
          return [-0.67 + 0.46 * Math.cos(a), 0.833 + 0.46 * Math.sin(a), -0.247];
        }),
        ru: ["Процессор", "Распределяем нагрузку по ядрам и проверяем температуру в игре."],
        en: ["Processor", "We balance the workload across CPU cores and check temperatures in game."],
      },
      {
        id: "RAM",
        tag: [895, 360],
        pin: [0.54, 0.87, -0.41],
        face: rect(-0.04, 0.16, 0.6, 1.59, -0.41),
        ru: ["Оперативная память", "Проверяем частоту памяти и подбираем тайминги."],
        en: ["Memory", "We check memory speed and tune the timings."],
      },
      {
        id: "GPU",
        tag: [895, 607],
        pin: [1.1, -0.555, 0.92],
        face: rect(-1.94, -0.88, 1.46, -0.28, 0.92),
        ru: ["Видеокарта", "Настраиваем графику и проверяем стабильность под нагрузкой."],
        en: [
          "Graphics card",
          "We tune graphics settings for your game and check stability under load.",
        ],
      },
    ];

    const lang = () => (document.documentElement.lang === "en" ? "en" : "ru");
    const text = (ru, en) => (lang() === "en" ? en : ru);
    const icon = (path) =>
      '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      path +
      '"/></svg>';
    const powerIcon = icon("M12 3v9 M6.8 5.9a8.6 8.6 0 1 0 10.4 0");
    const overlay = document.createElement("div");
    overlay.className = "rig-map";
    overlay.innerHTML =
      '<svg class="rig-pins" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">' +
      parts
        .map(
          ({ id }) =>
            '<g data-chip="' +
            id +
            '"><path class="rig-face"/><path class="rig-leader"/><circle r="6.8"/></g>',
        )
        .join("") +
      "</svg>" +
      parts
        .map(
          ({ id, tag }) =>
            '<button type="button" class="rig-key" data-chip="' +
            id +
            '" style="left:' +
            tag[0] / 10 +
            "%;top:" +
            tag[1] / 10 +
            '%" aria-expanded="false" aria-controls="rigInfo"><span><i aria-hidden="true"></i>' +
            id +
            "</span></button>",
        )
        .join("") +
      '<button class="rig-tool pc-switch" id="rigPower" type="button">' +
      powerIcon +
      "</button>" +
      '<div id="rigInfo" class="rig-info" role="status" aria-live="polite" aria-atomic="true" hidden>' +
      '<strong id="rigName"></strong><span></span></div>';
    stage.append(overlay);
    const info = overlay.querySelector("#rigInfo");
    const powerKey = overlay.querySelector("#rigPower");
    const onURL = preview.getAttribute("src");
    const offURL = "assets/rig-off.webp";
    let powered = true,
      active = null,
      pinned = null;
    function describe(item) {
      const [name, detail] = item[lang()];
      info.dataset.chip = item.id;
      info.firstElementChild.textContent = name;
      info.lastElementChild.textContent = detail;
    }
    function select(item) {
      if (item === active) return;
      active = item;
      for (const p of parts) {
        p.button.setAttribute("aria-expanded", String(p === item));
        p.group.classList.toggle("rig-lit", p === item);
      }
      info.hidden = !item;
      if (item) describe(item);
    }
    function closeTip() {
      pinned = null;
      overlay.removeAttribute("data-pinned");
      select(null);
    }
    function powerLabel() {
      powerKey.setAttribute("aria-pressed", String(powered));
      powerKey.setAttribute("aria-label", text("Питание модели ПК", "PC model power"));
      powerKey.title = powered
        ? text("Выключить ПК", "Turn PC off")
        : text("Включить ПК", "Turn PC on");
    }
    function translate() {
      for (const p of parts) p.button.setAttribute("aria-label", p.id + " · " + p[lang()][0]);
      canvas.setAttribute(
        "aria-label",
        lang() === "en" ? stage.dataset.labelEn : stage.dataset.labelRu,
      );
      if (active) describe(active);
      powerLabel();
    }
    for (const p of parts) {
      const [group, button] = overlay.querySelectorAll('[data-chip="' + p.id + '"]');
      p.group = group;
      p.button = button;
      p.faceNode = group.querySelector(".rig-face");
      p.leader = group.querySelector(".rig-leader");
      p.dot = group.querySelector("circle");
      for (const target of [button, p.faceNode]) {
        target.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "mouse" || e.buttons || pinned) return;
          if (target === button) center();
          select(p);
        });
        target.addEventListener("click", () => {
          if (pinned === p) return closeTip();
          center();
          pinned = p;
          overlay.setAttribute("data-pinned", "");
          select(p);
        });
      }
      button.addEventListener("focus", () => {
        if (button.matches(":focus-visible") && pinned !== p) {
          closeTip();
          select(p);
        }
      });
      button.addEventListener("blur", () => {
        if (!pinned) select(null);
      });
    }
    powerKey.addEventListener("pointerenter", () => {
      if (!pinned) select(null);
      center();
    });
    overlay.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !overlay.contains(e.relatedTarget)) closeTip();
    });
    stage.addEventListener("pointerleave", () => {
      if (!pinned && !active?.button.matches(":focus-visible")) select(null);
      center();
    });
    document.addEventListener("pointerdown", (e) => {
      if (active && !overlay.contains(e.target)) closeTip();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeTip();
        center();
      }
    });
    function project(yaw, pitch) {
      const a = (yaw * Math.PI) / 180,
        b = (pitch * Math.PI) / 180,
        sa = Math.sin(a),
        ca = Math.cos(a),
        sb = Math.sin(b),
        cb = Math.cos(b);
      function point([x, y, z]) {
        const depth = x * sa + z * ca,
          k = 2375 / (15.45 - depth * cb - y * sb);
        return [
          (500 + k * (x * ca - z * sa)).toFixed(1),
          (500 - k * (y * cb - depth * sb + 0.225)).toFixed(1),
        ];
      }
      for (const p of parts) {
        const [x, y] = point(p.pin),
          [tx, ty] = p.tag;
        p.faceNode.setAttribute("d", "M" + p.face.map(point).join("L") + "Z");
        p.leader.setAttribute(
          "d",
          "M" + tx + " " + ty + "H" + (+x + (tx < x ? -74 : 74)) + "L" + x + " " + y,
        );
        p.dot.setAttribute("cx", x);
        p.dot.setAttribute("cy", y);
      }
    }

    // WebGL is only needed while steering the tower on the home page.
    const rest = () => ({ yaw: 35, pitch: 13, light: Number(powered) });
    let here = rest(),
      goal = { ...here };
    const axes = Object.keys(here);
    const home = () => goal.yaw === 35 && goal.pitch === 13;
    let draw = null,
      failed = false,
      visible = false,
      frame = 0,
      last = 0;
    let phase = 0,
      slow = 0,
      economical = (navigator.hardwareConcurrency || 6) <= 3,
      refresh = true;
    const interval = 1000 / 30;
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function sleep() {
      stop();
      here = rest();
      goal = { ...here };
      phase = 0;
      project(35, 13);
      preview.hidden = false;
      canvas.style.opacity = "0";
      if (canvas.width > 1) canvas.width = canvas.height = 1;
    }
    function fallback() {
      failed = true;
      sleep();
      canvas.hidden = true;
    }
    function wake() {
      if (!failed && !frame && visible && !document.hidden) frame = requestAnimationFrame(update);
    }
    function resolution(full) {
      const host = stage;
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return false;
      const maxSide = full ? (economical ? 860 : 980) : economical ? 410 : 688;
      const ratio = Math.min(devicePixelRatio || 1, full ? 2 : 1.25, maxSide / Math.max(w, h));
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      refresh = false;
      return true;
    }
    let detailed = false;
    function update(now) {
      frame = 0;
      if (!visible || document.hidden || failed) return;
      const elapsed = last ? now - last : interval;
      if (elapsed < interval - 0.8) return wake();
      if (draw && draw.busy()) return wake();
      const dt = clamp(0.001 * elapsed, 0.001, 0.5);
      if (last && elapsed > 65 && (elapsed > 135 || ++slow >= 3) && !economical) {
        economical = refresh = true;
      }
      const amount = reduced.matches || elapsed > 170 ? 1 : 1 - Math.exp(-19 * dt);
      let moving = false;
      for (const field of axes) {
        const d = goal[field] - here[field];
        if (Math.abs(d) < (field === "yaw" || field === "pitch" ? 0.035 : 0.0015) || amount === 1)
          here[field] = goal[field];
        else {
          here[field] += d * amount;
          moving = true;
        }
      }
      if (!moving && home()) return sleep();
      if (!draw) {
        try {
          draw = initialise();
        } catch {
          return fallback();
        }
        if (!draw) return fallback();
        refresh = true;
      }
      const full = !moving;
      if ((refresh || detailed !== full || canvas.width <= 1) && !resolution(full)) return;
      detailed = full;
      if (!reduced.matches && moving) phase += dt * 0.92 * here.light;
      draw(here, phase);
      project(here.yaw, here.pitch);
      preview.hidden = true;
      canvas.style.opacity = "1";
      last = moving ? now : 0;
      if (moving) wake();
    }
    function center() {
      if (home()) return;
      goal = rest();
      wake();
    }
    function turn(e) {
      if (failed || !e.isPrimary || (reduced.matches && !e.buttons)) return;
      const r = stage.getBoundingClientRect();
      goal.yaw = 35 + clamp(((e.clientX - r.left) / r.width - 0.5) * 38, -19, 19);
      goal.pitch = 13 + clamp((0.5 - (e.clientY - r.top) / r.height) * 18, -9, 9);
      wake();
    }
    canvas.addEventListener("pointermove", turn);
    canvas.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") canvas.setPointerCapture(e.pointerId);
      turn(e);
    });
    canvas.addEventListener("pointercancel", center);
    canvas.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "mouse") center();
    });
    canvas.addEventListener("blur", center);
    canvas.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "Escape"].includes(e.key))
        return;
      e.preventDefault();
      if (e.key === "Home" || e.key === "Escape") return center();
      goal.yaw = clamp(
        goal.yaw + (e.key === "ArrowLeft" ? -5 : e.key === "ArrowRight" ? 5 : 0),
        16,
        54,
      );
      goal.pitch = clamp(
        goal.pitch + (e.key === "ArrowUp" ? 3 : e.key === "ArrowDown" ? -3 : 0),
        4,
        22,
      );
      wake();
    });
    powerKey.addEventListener("click", () => {
      closeTip();
      powered = !powered;
      stage.classList.toggle("pc-off", !powered);
      preview.src = powered ? onURL : offURL;
      goal.light = Number(powered);
      powerLabel();
      if (!preview.hidden && home()) here.light = goal.light;
      else wake();
    });
    reduced.addEventListener("change", center);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) sleep();
    });
    // Keep the right-hand controls above the two- or three-line tip on short phones.
    new ResizeObserver(([entry]) => {
      const side = entry.contentRect.width;
      if (!side) return;
      const clearance = (side < 225 ? 80 : 89) + 24;
      const lift = Math.max(0, Math.ceil((1000 * clearance) / side) - 393);
      for (const [part, y] of [
        [parts[1], 360],
        [parts[2], 607],
      ]) {
        part.tag[1] = y - lift;
        part.button.style.top = part.tag[1] / 10 + "%";
      }
      project(here.yaw, here.pitch);
      refresh = true;
      if (preview.hidden) wake();
    }).observe(stage);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        closeTip();
        sleep();
      }
    }).observe(stage);
    new MutationObserver(translate).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });
    translate();
    sleep();
    canvas.tabIndex = 0;
    canvas.hidden = false;
    canvas.addEventListener("webglcontextlost", fallback);
  }
  controls();
})();
