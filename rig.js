/* 96L3. Procedural tower, one fixed camera, no image or model downloads. */
(() => {
  "use strict";
  const stage = document.getElementById("heroRig");
  const canvas = document.getElementById("rigView");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // All surfaces share a single vertex buffer. Material 8 uses the colour
  // attribute for its rotor pivot so the chassis never moves with the blades.
  const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in vec2 uv;
layout(location=4) in float material;
uniform vec3 camera;
uniform float angle;
uniform bool depthPass;
out vec3 p,n,albedo,lightPos;
out vec2 st;
flat out int kind;
void main(){
 p=position; n=normal; albedo=color; st=uv; kind=int(material+.1);
 if(kind==8){
   float a=angle+color.y*1.7;
   mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
   p.yz=color.yz+rot*(position.yz-color.yz);
   n.yz=rot*normal.yz;
 }
 // Orthographic key light through the side window.
 lightPos=vec3(p.x+.38*p.z,p.y-.58*p.z,-p.z)/3.1;
 if(depthPass){
   gl_Position=kind==4 ? vec4(2.,2.,2.,1.) : vec4(lightPos,1.);
   return;
 }
 vec3 back=normalize(camera);
 vec3 right=normalize(cross(vec3(0.,1.,0.),back)),up=cross(back,right);
 vec3 v=p-camera;
 float d=-dot(v,back);
 gl_Position=vec4(4.87*dot(v,right),4.87*(dot(v,up)+.255),1.7*d-21.,d);
}`;
  const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 p,n,albedo,lightPos;
in vec2 st;
flat in int kind;
uniform vec3 camera;
uniform sampler2D typeface;
uniform sampler2DShadow shadowMap;
out vec4 outColor;
const vec3 ice=vec3(.27,.59,1.);
float peak(float d,float k){return exp(-abs(d)*k);}
float shadow(vec3 normal){
 vec3 q=lightPos*.5+.5;
 vec2 pixel=1./vec2(textureSize(shadowMap,0));
 float sum=0.;
 q.z-=.00068+.0017*(1.-abs(normal.z));
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
   sum+=texture(shadowMap,q+vec3(vec2(i,j)*pixel*1.55,0));
 return sum/9.;
}
void main(){
 vec3 N=normalize(n),V=normalize(camera-p),R=reflect(-V,N);
 float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),3.);
 vec3 col=albedo;
 float opacity=1.;
 if(kind==1){
   col=albedo*(.93+.11*N.z+.07*N.x);
 }else if(kind==8){
   // Slightly translucent polycarbonate with light gathered from the rim.
   float span=st.x, chord=st.y;
   float rail=peak(chord-.975,22.)+.7*peak(chord-.04,20.);
   float spec=pow(max(0.,dot(R,normalize(vec3(.71,.61,-.39)))),13.);
   col=vec3(.056,.087,.134)+ice*(.098+.15*span+.16*sin(chord*3.14)
       +.55*pow(span,4.)+.19*rail+.087*N.y)+vec3(.18,.22,.28)*spec;
 }else if(kind==3){
   // Fresnel reflection from the two panes of tinted glass.
   float line=p.x+p.y*.41-p.z*.7;
   float strip=smoothstep(.69,.76,line)*(1.-smoothstep(.76,1.67,line));
   float ceiling=peak(p.y-2.22,2.4);
   col=vec3(.08,.15,.23)+vec3(.38,.48,.56)*(strip+.49*ceiling);
   opacity=.044+.078*strip+.103*ceiling+.23*edge;
 }else if(kind==4){
   vec4 glyph=texture(typeface,st);
   if(glyph.a<.32)discard;
   col=glyph.rgb*albedo;
 }else{
   vec3 L=normalize(vec3(-.38,.58,1.));
   float key=shadow(N);
   float inside=(1.-smoothstep(1.02,1.16,p.z))*(1.-smoothstep(1.78,1.96,abs(p.x)));
   float ao=1.-inside*(.22*peak(p.y+1.32,6.)+.23*peak(p.y-1.73,6.)+.21*peak(p.z+.85,6.));
   float shade=.42+.17*N.y+.26*max(0.,N.x)+.66*key*max(dot(N,L),0.);
   float polish=kind==6?1.:.40;
   float streak=peak(R.y-.69,13.)+.73*peak(R.x+.76,22.)+.52*peak(R.y+.41,19.);
   float softbox=pow(max(0.,dot(R,normalize(vec3(-.64,.18,.84)))),12.);
   float shine=(streak+.51*edge+.41*softbox)*polish*(.37+.63*key);
   col=(albedo*shade+vec3(.29,.355,.44)*shine)*ao;
   if(kind==6){
     float grain=fract(52.982*fract(dot(p,vec3(19.31,221.7,81.29))));
     col*=.94+.10*grain;
   }
   if(kind==7){
     float braid=sin(104.*st.x+16.*st.y)*sin(104.*st.x-16.*st.y);
     col=col*(.76+.15*braid)+vec3(.15,.19,.24)*pow(max(0.,N.y*.67+N.z*.74),5.);
   }
   if(kind==5){
     vec2 grid=fract(st)-.5;
     float fw=max(fwidth(st.x),fwidth(st.y));
     float hole=1.-smoothstep(.23,.23+max(.035,fw*.47),length(grid));
     col=mix(col,vec3(.008,.013,.022),mix(hole,.46,smoothstep(.26,.94,fw)));
   }
   // Diffuse spill from the radiator, RAM, pump and intake fans.
   float trim=peak(p.y-1.81,5.8)+.82*peak(p.y+1.35,7.);
   float ring=peak(length(p.xy-vec2(-.67,.816))-.383,9.)*peak(p.z+.25,2.5);
   float ram=(peak(p.x-.139,10.)+peak(p.x-.461,10.))*peak(p.z+.39,4.)
       *(1.-smoothstep(.49,.74,abs(p.y-.86)));
   float fans=peak(length(vec2(mod(p.y+.6075,1.285)-.6425,p.z))-.55,10.)*peak(p.x-2.07,5.);
   float rear=peak(length(p.yz-vec2(.997,.253))-.57,9.)*peak(p.x+1.85,4.);
   // A soft occlusion band where the card and the case meet.
   if(p.y< -1.32 && N.y>.6)
     col*=.49+.51*smoothstep(.72,1.14,max(abs(p.x+.24)*.51,p.z));
   col+=ice*(inside*(.19*trim+.41*ring+.40*ram+.23*peak(p.x-1.7,4.)+.042)+.57*fans+.49*rear);
 }
 outColor=vec4(col,opacity);
}`;
  const yaw = 33 * Math.PI / 180, pitch = 13 * Math.PI / 180, distance = 15.45;
  // If GPU acceleration is disabled, project the same triangles once on the CPU.
  // Interpolate depth and label UVs in perspective so occlusion still works.
  function rasterize(mesh, atlas) {
    const size = Math.min(960, Math.max(620, stage.clientWidth*2));
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const pixels = ctx.createImageData(size, size);
    const depth = new Float32Array(size * size);
    const letters = atlas.getImageData(0, 0, 1024, 512).data;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    const tilt = Math.sin(pitch), up = Math.cos(pitch);
    for (let i=0; i<mesh.length; i+=12) {
      const x=mesh[i], y=mesh[i+1], z=mesh[i+2];
      const f=sin*x+cos*z;
      const w=1/(distance-f*up-y*tilt);
      mesh[i]=size*.5*(1+4.87*(cos*x-sin*z)*w);
      mesh[i+1]=size*.5*(1-4.87*(up*y-tilt*f+.255)*w);
      mesh[i+2]=w;
      mesh[i+9]*=w;
      mesh[i+10]*=w;
    }
    const dst = pixels.data;
    for (let i=0; i<mesh.length; i+=36) {
      const kind=mesh[i+11];
      if(kind===3) continue;
      const ax=mesh[i], ay=mesh[i+1], bx=mesh[i+12], by=mesh[i+13], cx=mesh[i+24], cy=mesh[i+25];
      const dx=bx-ax, dy=by-ay, ex=cx-ax, ey=cy-ay;
      const det=dy*ex-dx*ey;
      if(det<.001) continue;
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))), right=Math.min(size-1,Math.max(ax,bx,cx));
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))), bottom=Math.min(size-1,Math.max(ay,by,cy));
      const ny=mesh[i+4], nz=mesh[i+5];
      const lighting=kind===1 || kind===4 ? 1 :
        .65+.21*ny+.35*nz+(kind === 6 ? .19 : 0);
      let r=mesh[i+6]*lighting, g=mesh[i+7]*lighting, b=mesh[i+8]*lighting;
      for(let y=top; y<=bottom; y++) for(let x=left; x<=right; x++){
        const s=((y-ay)*ex-(x-ax)*ey)/det, t=((x-ax)*dy-(y-ay)*dx)/det, h=1-s-t;
        if(s<0 || t<0 || h<0) continue;
        const w=mesh[i+2]*h+mesh[i+14]*s+mesh[i+26]*t, j=y*size+x;
        if(depth[j]>=w) continue;
        let gain=1;
        if(kind===4 || kind===5 || kind===8){
          const u=(mesh[i+9]*h+mesh[i+21]*s+mesh[i+33]*t)/w;
          const v=(mesh[i+10]*h+mesh[i+22]*s+mesh[i+34]*t)/w;
          if(kind===4){
            const index=4*(Math.floor(u*1024)+1024*Math.floor(v*512));
            if(letters[index+3]<80) continue;
            r=letters[index]/255; g=letters[index+1]/255; b=letters[index+2]/255;
          }else if(kind===8){
            b=.23+.17*ny+.24*u+.22*u**4+.09*Math.sin(v*3.14); r=.32*b; g=.63*b;
          }else if((u%1-.5)**2+(v%1-.5)**2<.09) gain=.23;
        }
        depth[j]=w;
        dst[j*4]=r*255*gain; dst[j*4+1]=g*255*gain; dst[j*4+2]=b*255*gain; dst[j*4+3]=255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }

  function towerMesh() {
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
    function wire(points, r, c = black, steps = 24, material = 0) {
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
          ring.push([add(pos, norm, r), norm, t, j / 10]);
          if (i && j)
            for (const v of [last[j - 1], ring[j], last[j], last[j - 1], ring[j - 1], ring[j]])
              vertexData(v[0], v[1], c, material, v[2], v[3]);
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
      box(x + 0.049, 0, 1.178, 0.012, 4.32, 0.009, steel, 6);
    }
    for (const y of [2.209, -2.18]) box(0, y, 1.181, 4.285, 0.017, 0.017, light);
    for (const x of [-2.048, 2.035]) for (const y of [2.145, -2.14]) screw([x, y, 1.19]);
    // The thin bright chamfers separate the glass from the powder-coated frame.
    for (const sign of [-1, 1])
      plane([sign*2.135,0,1.179],unit([1,0,-sign]),yAxis,.019,4.355,light,6);
    plane([0,2.214,1.181],xAxis,unit([0,1,-1]),4.271,.024,light,6);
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
      box(2.149, 0, z, 0.036, 4.44, 0.036, steel, 6);
    }
    for (let j = 0; j < 68; j++) box(1.93, -2.04 + 0.061 * j, 1.168, 0.147, 0.024, 0.021, carbon);
    for (const z of [-0.91, 0.91]) {
      box(2.075, 0, z, 0.115, 4.22, 0.136, carbon);
      for (let j = 0; j < 55; j++) box(2.139, -2.04 + 0.076 * j, z, 0.012, 0.021, 0.111, steel);
    }
    // The intake and exhaust share an axial bearing, profiled aluminium
    // rings and nine pitched blades. The moving vertices keep a fixed pivot.
    function axialFan(hub, scale) {
      const [x, y, z] = hub;
      const point = (r, a, depth) =>
        [x + depth, y + scale*r*Math.sin(a), z - scale*r*Math.cos(a)];
      const face = (depth, r, color, mat = 0, hole = 0) =>
        disk([x+depth,y,z], toward, yAxis, r*scale, color, mat, hole*scale, 72);
      function bevel(r, depth, end, outer, color, mat = 0) {
        for (let i = 0; i < 72; i++) {
          const a = i*TAU/72, b = (i+1)*TAU/72, mid = (a+b)/2;
          const norm = unit([scale*(end-r), (depth-outer)*Math.sin(mid), (outer-depth)*Math.cos(mid)]);
          quad(point(r,a,depth), point(end,a,outer), point(end,b,outer), point(r,b,depth),
            norm, color, mat);
        }
      }
      face(.002, .626, carbon);
      bevel(.493,.003,.521,.096,steel,6);
      bevel(.521,.096,.537,.111,blue,1);
      face(.111,.571,ice,1,.536);
      face(.112,.562,frost,1,.541);
      bevel(.571,.111,.587,.094,blue,1);
      face(.094,.609,black,0,.587);
      bevel(.609,.094,.619,.079,light,6);
      face(.078,.625,carbon,0,.619);

      const rows=7, cols=4;
      for (let blade=0; blade<9; blade++) {
        const profile=(u,v)=>{
          const a=blade*TAU/9 + .56*u*u + (.65-.081*u)*(v-.5);
          const r=.139+.365*u-.018*u**6*(v-.5)**2;
          const lift=.051+.033*(v-.5)+.011*Math.sin(v*Math.PI)-.011*u;
          return point(r,a,lift);
        };
        for (let j=0; j<rows; j++) for(let k=0;k<cols;k++) {
          const u=j/rows,v=k/cols,s=(j+1)/rows,t=(k+1)/cols;
          const a=profile(u,v),b=profile(s,v),c=profile(s,t),d=profile(u,t);
          const normal=unit(cross(sub(c,a),sub(d,b)));
          quad(a,b,c,d,normal,hub,8,[u,v,s,t]);
        }
      }
      bevel(.176,.01,.176,.108,frame);
      bevel(.176,.108,.157,.128,light,6);
      face(.129,.157,black);
      face(.13,.141,steel,6,.133);
      face(.131,.123,frame,6);
      for(const delta of [-.018,.018])
        plane([x+.133,y+delta,z],unit([0,-.32,-1]),yAxis,.128,.018,chrome,6);
      for (const a of [-.55,.55]) for (const b of [-.55,.55])
        screw([x+.071,y+a*scale,z+b*scale], toward,yAxis,.032);
    }
    for (const y of [1.32,.035,-1.25]) {
      box(1.992,y,0,.076,1.278,1.344,black);
      axialFan([2.031,y,0],1);
    }
    for (const z of [-0.763, 0.763]) {
      box(2.13, 0.032, z, 0.04, 3.94, 0.075, frame);
      box(2.153, 0.032, z, 0.016, 3.935, 0.018, light, 6);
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
    {
      // Socket, capacitor cans and pump housing are turned parts. Each section
      // has a real side wall, including the bevel between adjacent diameters.
      function barrel(x, y, z, r, length, color, type = 0, end = r, n = 48, vertical = false) {
        const c = [x, y, z], V = vertical ? toward : yAxis, axis = vertical ? yAxis : zAxis;
        const top = add(c, axis, length);
        const radial = a => at([0, 0, 0], xAxis, Math.cos(a), V, Math.sin(a));
        let u = xAxis;
        for (let k = 1; k <= n; k++) {
          const v = radial(TAU * k / n);
          const normal = unit(add(unit(add(u, v)), axis, (r - end) / length));
          quad(add(c, u, r), add(c, v, r), add(top, v, end), add(top, u, end), normal, color, type);
          u = v;
        }
        disk(top, xAxis, V, end, color, type, 0, n);
      }

      // Matte PCB, paired traces, via pads, chipset and M.2 heat spreaders.
      box(-0.635, 0.274, -0.899, 2.676, 3.21, 0.102, [0.032, 0.046, 0.053]);
      const trace = [0.115, 0.144, 0.146];
      for (let i = 0; i < 12; i++) {
        const x = -0.93 + i * 0.073, y = 0.021 + i * 0.014;
        plane([x, y + 0.151, -0.846], xAxis, yAxis, 0.01, 0.302, trace);
        plane([x + 0.07, y - 0.07, -0.846], unit([1, -1, 0]), unit([1, 1, 0]), 0.201, 0.01, trace);
        disk([x + 0.14, y - 0.14, -0.844], xAxis, yAxis, 0.017, light, 0, 0.009, 8);
      }
      for (const y of [-0.055, -0.72, -1.112]) {
        box(-0.795, y, -0.764, 1.53, 0.203, 0.169, frame);
        for (let j = -1; j <= 1; j++)
          box(-0.8, y + j * 0.057, -0.667, 1.269, 0.031, 0.036, steel, 6);
        for (const x of [-1.486, -0.103]) screw([x, y, -0.676]);
      }
      box(0.391, -0.757, -0.755, 0.525, 0.861, 0.228, steel, 6);
      for (let j = 0; j < 8; j++)
        plane([0.388, -1.018 + j * 0.073, -0.638], unit([1, 0.4, 0]), yAxis, 0.55, 0.032, carbon);
      for (let j = 0; j < 7; j++) {
        const x = -1.864 + 0.111 * j;
        box(x, 0.134, -0.82, 0.078, 0.088, 0.063, frame);
        for (const y of [0.084, 0.183]) box(x, y, -0.821, 0.078, 0.018, 0.05, light);
      }

      // I/O cover, voltage regulator fins, inductors and solid capacitors.
      box(-1.747, 0.915, -0.644, 0.402, 1.343, 0.415, frame);
      for (let j = 0; j < 13; j++)
        box(-1.746, 0.351 + j * 0.092, -0.426, 0.363, 0.046, 0.047, steel, 6);
      box(-0.867, 1.602, -0.68, 1.561, 0.205, 0.35, frame);
      for (let j = 0; j < 24; j++)
        box(-1.595 + j * 0.063, 1.602, -0.492, 0.026, 0.205, 0.047, light, 6);
      for (let j = 0; j < 8; j++) {
        const x = -1.386 + j * 0.157, y = 0.301 + j * 0.15;
        box(x, 1.406, -0.749, 0.129, 0.123, 0.177, steel);
        box(-1.443, y, -0.74, 0.129, 0.125, 0.196, steel);
        for (const [cx, cy] of [[-1.305, y], [x, 0.221]]) {
          barrel(cx, cy, -0.841, 0.051, 0.163, frame, 0, 0.051, 10);
          disk([cx, cy, -0.676], xAxis, yAxis, 0.042, light, 6, 0, 10);
        }
      }

      // Two fitted DIMMs in the second and fourth sockets. The empty
      // connectors retain their contact rows, centre keys and locking tabs.
      for (let i = 0; i < 4; i++) {
        const x = -0.022 + i * 0.161;
        box(x, 0.864, -0.778, 0.13, 1.447, 0.152, frame);
        box(x, 0.864, -0.697, 0.047, 1.294, 0.014, carbon);
        for (const y of [0.174, 1.55]) {
          box(x, y, -0.677, 0.129, 0.083, 0.145, steel);
          box(x, y, -0.601, 0.101, 0.022, 0.013, light);
        }
        if (!(i % 2)) {
          for (const dx of [-0.022, 0.022])
            plane([x + dx, 0.854, -0.686], xAxis, yAxis, 0.009, 1.248, [0.39, 0.292, 0.17]);
          box(x, 0.796, -0.684, 0.063, 0.038, 0.019, steel);
          continue;
        }
        box(x, 0.857, -0.559, 0.118, 1.302, 0.296, black);
        box(x + 0.059, 0.862, -0.529, 0.012, 1.22, 0.194, steel, 6);
        for (let j = 0; j < 7; j++)
          plane([x + 0.066, 0.357 + j * 0.158, -0.527], toward, unit([0, 1, 0.52]), 0.171, 0.057, black);
        box(x, 0.86, -0.416, 0.115, 1.216, 0.055, blue, 1);
        box(x, 0.86, -0.388, 0.086, 1.206, 0.025, ice, 1);
        box(x, 0.86, -0.374, 0.059, 1.194, 0.008, frost, 1);
        for (const y of [0.273, 1.446]) {
          const skew = unit([1, y < 1 ? 0.58 : -0.58, 0]);
          plane([x, y, -0.368], skew, yAxis, 0.153, 0.093, frame);
          plane([x, y, -0.366], skew, yAxis, 0.15, 0.018, chrome, 6);
        }
      }
      // The ATX harness bends back through the cable-management aperture.
      box(0.623, 0.907, -0.705, 0.14, 0.585, 0.305, carbon);
      for (let j = 0; j < 12; j++) {
        const y = 0.675 + j * 0.042;
        wire([[0.623, y, -0.579], [0.609, y, -0.16], [1.01, y + 0.154, -0.216], [0.908, y + 0.186, -0.819]],
          0.02, j % 4 === 1 ? steel : black, 14, 7);
      }
      box(0.779, 0.968, -0.346, 0.048, 0.531, 0.067, frame);

      // Four spring posts and a machined water block with a recessed dial.
      const cx = -0.67, cy = 0.816;
      box(cx, cy, -0.728, 0.949, 0.906, 0.233, black);
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
        const x = cx + 0.459 * dx, y = cy + 0.447 * dy, axis = unit([dx, dy, 0]);
        barrel(x, y, -0.821, 0.066, 0.289, black, 0, 0.066, 12);
        plane([x - 0.088 * dx, y - 0.088 * dy, -0.528], axis, cross(zAxis, axis), 0.326, 0.13, light, 6);
        barrel(x, y, -0.53, 0.077, 0.084, steel, 6, 0.067, 8);
        screw([x, y, -0.444], xAxis, yAxis, 0.045);
      }
      barrel(cx, cy, -0.655, 0.413, 0.125, frame, 0, 0.47);
      barrel(cx, cy, -0.53, 0.47, 0.225, black);
      for (const z of [-0.504, -0.465, -0.431])
        barrel(cx, cy, z, 0.476, 0.016, steel, 6);
      barrel(cx, cy, -0.336, 0.473, 0.022, blue, 1);
      barrel(cx, cy, -0.305, 0.471, 0.063, light, 6, 0.433);
      const dial = (z, r, inner, c, mat = 0) => disk([cx, cy, z], xAxis, yAxis, r, c, mat, inner, 72);
      dial(-0.24, 0.428, 0, carbon);
      dial(-0.237, 0.409, 0.357, blue, 1);
      dial(-0.234, 0.401, 0.367, ice, 1);
      dial(-0.231, 0.396, 0.381, white, 1);
      dial(-0.229, 0.342, 0.334, steel, 6);
      label([cx, cy, -0.225], xAxis, yAxis, 0.957, 0.218);

      // Sleeved supply and return lines arch over the DIMMs to the radiator.
      for (let i = 0; i < 2; i++) {
        const x = cx - 0.089 + i * 0.178, tx = 1.313 - i * 0.189, z = -0.409;
        barrel(x, 1.205, z, 0.091, 0.132, steel, 6, 0.085, 16, true);
        barrel(x, 1.312, z, 0.086, 0.063, frame, 0, 0.08, 16, true);
        const depth = 0.279 + i * 0.193;
        wire([[x, 1.352, z], [x, 1.7 - i * 0.208, 0.145],
          [tx - 0.067, 1.234 - i * 0.211, depth], [tx, 1.635, depth]], 0.061, frame, 34, 7);
        barrel(tx, 1.597, depth, 0.079, 0.155, black, 0, 0.106, 16, true);
        barrel(tx, 1.619, depth, 0.087, 0.032, light, 6, 0.092, 16, true);
      }
    }
    // Rear exhaust and top radiator
    box(-1.94, .997, .253, .142, 1.374, 1.39, black);
    axialFan([-1.865,.997,.253],1.062);
    box(-0.093, 1.982, 0.075, 3.802, 0.237, 1.862, black);
    for (let j = 0; j < 3; j++) {
      let x = -1.362 + j * 1.264;
      box(x, 1.824, 0.144, 1.235, 0.195, 1.507, frame);
      box(x, 1.819, 0.915, 1.083, 0.058, 0.033, blue, 1);
      box(x, 1.822, 0.934, 1.035, 0.029, 0.01, ice, 1);
      for (const k of [-0.566, 0.566]) screw([x + k, 1.824, 0.921], xAxis, yAxis, 0.022);
    }
    for (let i = 0; i < 77; i++) box(-1.942 + i * 0.048, 1.981, 1.014, 0.016, 0.139, 0.034, steel);
    // Perforated deck below the card with a folded lip.
    plane([-.61,-1.364,.16], xAxis,toward,2.43,1.39,steel,5,[0,0,41,23]);
    box(-.63,-1.356,.914,2.51,.018,.023,steel,6);
    // Graphics card. The cooler wraps around the PCB and the pass-through fan.
    {
      const titanium = [0.37, 0.398, 0.435], graphite = [0.093, 0.109, 0.135];
      for (let j = 0; j < 7; j++)
        box(-1.927, -0.047 - 0.199 * j, 0.066, 0.147, 0.117, 1.523, frame);
      box(-1.878, -0.568, 0.088, 0.081, 0.696, 1.534, light, 6);
      box(-0.74, -0.317, 0.012, 2.19, 0.043, 1.545, carbon);
      box(-0.225, -0.593, 0.018, 3.249, 0.441, 1.336, carbon);
      box(-0.228, -0.831, 0.029, 3.29, 0.062, 1.465, black);

      // Separate aluminum fins with inset heat pipes visible through the gaps.
      for (const y of [-0.48, -0.675])
        box(-0.24, y, 0.7, 3.215, 0.05, 0.041, steel);
      for (let j = 0; j < 63; j++) {
        const x = -1.809 + j * 0.051;
        if (x > -1.52 && x < -0.07) continue;
        box(x, -0.569, 0.72, 0.016, 0.481, 0.203, graphite);
        plane([x, -0.569, 0.823], xAxis, yAxis, 0.016, 0.445, light, 6);
      }
      box(1.394, -0.55, 0.043, 0.081, 0.53, 1.454, black);
      for (let j = 0; j < 9; j++)
        box(1.439, -0.756 + j * 0.048, 0.037, 0.024, 0.015, 1.22, steel, 6);
      for (const z of [-0.668, 0.735]) {
        box(1.428, -0.555, z, 0.087, 0.516, 0.147, graphite, 6);
        for (const y of [-0.406, -0.713]) screw([1.474, y, z], toward, yAxis, 0.033);
      }

      // Backplate and recessed exhaust on the upper side.
      box(-0.22, -0.279, 0.041, 3.341, 0.083, 1.463, graphite, 6);
      for (const x of [-1.77, -0.26, 1.325])
        for (const z of [-0.574, 0.627]) screw([x, -0.235, z], xAxis, toward, 0.032);
      for (let i = 0; i < 10; i++)
        plane([-1.57 + i * 0.082, -0.235, 0.05], xAxis, [0.46, 0, -1], 0.041, 1.034, carbon);
      const hub = [0.755, -0.227, 0.041];
      disk(hub, xAxis, toward, 0.627, carbon);
      disk(add(hub, yAxis, 0.006), xAxis, toward, 0.637, light, 6, 0.61);
      for (let i = 0; i < 11; i++) {
        const a = i * TAU / 11;
        const tip = (r, t, y) => [hub[0] + r * Math.cos(a + t), y, hub[2] - r * Math.sin(a + t)];
        quad(tip(0.13, 0, -0.215), tip(0.588, 0.45, -0.222),
          tip(0.572, 0.932, -0.2), tip(0.13, 0.43, -0.2), yAxis, steel);
      }
      disk(add(hub, yAxis, 0.039), xAxis, toward, 0.159, black);
      disk(add(hub, yAxis, 0.041), xAxis, toward, 0.153, light, 6, 0.141);

      // Machined side rails with a folded bevel and a crossing pair of braces.
      for (const y of [-0.829, -0.302]) {
        box(-0.23, y, 0.817, 3.309, 0.081, 0.126, graphite, 6);
        box(1.413, y, 0.04, 0.104, 0.082, 1.535, light, 6);
        plane([-0.229, y - 0.006, 0.882], xAxis, yAxis, 3.298, 0.055, titanium, 6);
        plane([-0.229, y + 0.029, 0.878], xAxis, [0, 0.8, -0.6], 3.298, 0.02, chrome, 6);
      }
      box(-0.793, -0.566, 0.798, 1.532, 0.464, 0.112, carbon);
      label([-0.835, -0.565, 0.858], xAxis, yAxis, 1.466, 0.276, 1);
      box(-0.866, -0.365, 0.857, 1.305, 0.012, 0.009, ice, 1);
      for (const y of [-0.726, -0.419]) screw([-1.496, y, 0.86], xAxis, yAxis, 0.024);
      for (const sign of [-1, 1]) {
        const axis = unit([1, 0.786 * sign, 0]), up = cross(zAxis, axis);
        const p = [0.099, -0.565, 0.879 + sign * 0.005];
        plane(p, axis, up, 0.785, 0.087, titanium, 6);
        plane(add(p, up, 0.05), axis, add(up, zAxis, -0.85), 0.785, 0.014, chrome, 6);
        for (const k of [-1, 1])
          plane(add(add(p, up, k * 0.045), zAxis, -0.03), axis, [0, 0, -k], 0.785, 0.059, steel);
      }

      // Recessed power socket, keyed plug and combed, sleeved leads.
      box(0.67, -0.385, 0.862, 0.46, 0.179, 0.138, black);
      box(0.67, -0.399, 0.945, 0.407, 0.132, 0.087, graphite);
      box(0.67, -0.324, 0.944, 0.143, 0.043, 0.117, steel);
      for (let j = 0; j < 8; j++) {
        const x = 0.502 + j * 0.048;
        wire([[x, -0.402, 0.966], [x, -0.412, 1.226],
          [x + 0.2, -1.28, 1.2], [x + 0.25, -1.431, 0.59]],
          0.022, j === 1 || j === 6 ? light : frame, 20, 7);
      }
      box(0.776, -0.866, 1.105, 0.428, 0.062, 0.079, graphite);
      plane([0.776, -0.849, 1.146], xAxis, yAxis, 0.401, 0.009, light, 6);
      box(0.92, -1.351, 0.746, 0.513, 0.035, 0.315, carbon);
    }

    const solid = verts.length / 12;
    // Clear side and front. The reflections follow the eye.
    plane([0, 0, 1.195], xAxis, yAxis, 4.246, 4.356, white, 3);
    plane([2.171, 0.029, 0], toward, yAxis, 2.204, 4.279, white, 3);
    const size = verts.length / 12;
    return {verts, atlas, solid, size};
  }
  function initialise(gl) {
    function link(frag) {
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, frag]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      return program;
    }
    const program = link(fragment);
    const depth = link(`#version 300 es
precision highp float;
void main(){}`);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    const {verts, atlas, solid, size} = towerMesh();
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.generateMipmap(gl.TEXTURE_2D);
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
    // The chassis and lighting stay fixed. Render its shadow map just once.
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    const shadow = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shadow);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1024, 1024);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.useProgram(depth);
    gl.uniform1i(gl.getUniformLocation(depth,"depthPass"), 1);
    gl.viewport(0,0,1024,1024);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, solid);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fbo);
    gl.deleteProgram(depth);
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program, "shadowMap"), 1);
    const angle = gl.getUniformLocation(program, "angle");
    gl.uniform3f(gl.getUniformLocation(program,"camera"),
      distance*Math.sin(yaw)*Math.cos(pitch), distance*Math.sin(pitch),
      distance*Math.cos(yaw)*Math.cos(pitch));
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // Skip an animation frame if the previous one is still on the GPU.
    let pending = null;
    return function draw(phase, force) {
      if (pending) {
        if (!force && gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED) return;
        gl.deleteSync(pending);
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(angle, phase);
      gl.drawArrays(gl.TRIANGLES, 0, solid);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, solid, size-solid);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    };
  }

  const gl=canvas.getContext("webgl2", {
    alpha:true, antialias:true, premultipliedAlpha:true, powerPreference:"low-power"
  });
  let draw, frame = 0, phase = 0, last = 0, slow = 0, visible = false;
  function pause() {
    cancelAnimationFrame(frame);
    frame=last=0;
  }
  function tick(now) {
    frame=0;
    if (!draw || !visible || document.hidden || gl.isContextLost()) return;
    const dt=now-last;
    const spin=!reduced.matches && slow<4;
    if (!last || !spin || dt>=1000/24-1) {
      if(last && spin){
        phase+=.00095*Math.min(90,dt);
        if(dt>95) slow++;
        else slow=Math.max(0,slow-1);
      }
      draw(phase, !last || !spin);
      last = now;
    }
    if (spin) frame = requestAnimationFrame(tick);
  }
  function refresh() {
    pause();
    if (!visible || document.hidden || !gl || gl.isContextLost()) return;
    const width=stage.clientWidth;
    if(!width) return;
    const side = Math.min(1280, Math.round(width * Math.max(1.7, window.devicePixelRatio || 1)));
    if (canvas.width!==side) canvas.width=canvas.height=side;
    if (!draw) draw = initialise(gl);
    frame=requestAnimationFrame(tick);
  }
  if (!gl) {
    const {verts, atlas} = towerMesh();
    rasterize(verts,atlas.getContext("2d"));
    return;
  }
  canvas.addEventListener("webglcontextlost", event=>{
    event.preventDefault();
    pause();
    draw=null;
  });
  canvas.addEventListener("webglcontextrestored",refresh);
  document.addEventListener("visibilitychange",refresh);
  reduced.addEventListener("change",refresh);
  new ResizeObserver(refresh).observe(stage);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    refresh();
  },{rootMargin:"80px"}).observe(stage);
})();

/* Only the three outside labels accept input. The canvas remains inert. */
(() => {
  const map = document.querySelector("#heroRig .rig-map");
  if (!map) return;
  const keys = map.querySelectorAll(".rig-key");
  let active = null;
  let pinned = null;

  function show(key) {
    if (key === active) return;
    active = key;
    for (const button of keys) {
      const open = button === key;
      button.setAttribute("aria-expanded", String(open));
      button.parentElement.classList.toggle("is-open", open);
      document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
    }
  }

  function close() {
    pinned = null;
    map.classList.remove("is-pinned");
    show(null);
  }

  for (const key of keys) {
    key.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !event.buttons && !pinned) show(key);
    });
    key.addEventListener("pointerleave", () => {
      if (key === active && !pinned && !key.matches(":focus-visible")) close();
    });
    key.addEventListener("focus", () => {
      if (key.matches(":focus-visible")) show(key);
    });
    key.addEventListener("blur", () => {
      if (key === active) close();
    });
    key.addEventListener("click", () => {
      if (pinned === key) return close();
      pinned = key;
      map.classList.add("is-pinned");
      show(key);
    });
  }
  document.addEventListener("pointerdown", event => {
    if (active && !map.contains(event.target)) close();
  });
  document.addEventListener("keydown", event => {
    if (active && event.key === "Escape") close();
  });
})();
