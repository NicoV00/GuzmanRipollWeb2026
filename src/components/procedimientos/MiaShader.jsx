import { useEffect, useRef } from "react";

/* Fondo rosa de Mia con la técnica de spring.tech: color base PLANO (sin manchas de luz) y una
   segunda tinta que aparece solo en líneas horizontales; el grosor de cada línea sale de una forma
   orgánica que se mueve lento, así el dibujo se arma con líneas y no con degradés. Más un grano
   apenas visible. Las dos tintas tienen una luminosidad parecida: el texto blanco se lee en todo
   el bloque.
   Dos pasadas para que no trabe el scroll en placas integradas: la forma (lo caro) se calcula en
   una textura chica, un punto por línea y cada 3px de ancho; la pasada grande solo la lee y dibuja
   las líneas.
   WebGL propio y liviano: se frena fuera de pantalla y con la pestaña oculta, ~30 cuadros por
   segundo, y con movimiento reducido dibuja un solo cuadro. Sin WebGL queda el color plano. */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const PERIOD = 5; // alto de cada línea, en px
const COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uT;      // uRes en px de CSS
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
`;
const FORM = `${COMMON}
uniform vec2 uTex;
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){ return noise(p)*.72+noise(p*2.03+7.1)*.24+noise(p*4.1+3.7)*.04; }
void main(){
  float row=floor(gl_FragCoord.y);
  vec2 px=vec2(gl_FragCoord.x/uTex.x*uRes.x,(row+.5)*${PERIOD}.);
  vec2 uv=px/max(uRes.x*.62,uRes.y);       // la forma se lee una vez por línea: bordes con escalón
  uv.x+=(hash(vec2(row,3.))-.5)*.002;      // borde apenas irregular, como impreso
  float t=uT*.065;
  vec2 q=vec2(fbm(uv*1.25+vec2(t,-t*.6)),fbm(uv*1.25+vec2(4.2-t*.5,1.3+t)));
  float f=fbm(uv*1.15+q*1.9+vec2(-t*.7,2.4));
  float a=smoothstep(.50,.565,f)*smoothstep(.74,.60,f); // pliegue claro: banda, no mancha
  float b=smoothstep(.40,.27,f);           // pliegue profundo (ciruela), poco
  vec2 m=(px-uRes*.5)/(uRes*vec2(.46,.44)); // centro calmo: detrás del texto las líneas casi desaparecen
  float calm=mix(.22,1.,smoothstep(.45,1.15,length(m)));
  gl_FragColor=vec4(a*calm,b*calm,0.,1.);
}`;
const LINES = `${COMMON}
uniform float uDpr; uniform float uRows; uniform sampler2D uForm;
uniform vec3 uBase; uniform vec3 uInk; uniform vec3 uDeep;
void main(){
  vec2 px=gl_FragCoord.xy/uDpr;            // px de CSS
  vec2 ab=texture2D(uForm,vec2(px.x/uRes.x,(floor(px.y/${PERIOD}.)+.5)/uRows)).rg;
  float y=abs(fract(px.y/${PERIOD}.)-.5)*2.; // 0 en el centro de la línea, 1 en el borde
  float aa=2./(${PERIOD}.*uDpr)+.06;
  float la=ab.x*.54, lb=ab.y*.62;
  float ma=smoothstep(la+aa,la-aa,y)*smoothstep(0.,.12,ab.x);
  float mb=smoothstep(lb+aa,lb-aa,y)*smoothstep(0.,.12,ab.y);
  vec3 c=uBase;
  c=mix(c,uInk,ma*.68);
  c=mix(c,uDeep,mb*.50);
  c+=(hash(floor(px)+floor(mod(uT,8.)*8.))-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;

/* Variante "print" (bloque "Mia es para vos?" + comparación, como "Made for your team" de spring.tech): formas
   grandes tipo foto en dos tintas (deep → base → ink), con las líneas en TODO el bloque y grano de
   impresión en los bordes de las formas. Debajo de los textos el claro se apaga: se lee siempre. */
const FORM_PRINT = FORM.slice(0, FORM.indexOf("void main")) + `
void main(){
  vec2 px=gl_FragCoord.xy/uTex*uRes;
  vec2 n=px/uRes;                           // 0..1, y hacia arriba
  float top=uRes.y-px.y;                    // px desde arriba del bloque
  vec2 uv=px/max(uRes.x*.62,min(uRes.y,900.));
  float t=uT*.034;
  vec2 q=vec2(fbm(uv*.95+vec2(t,-t*.5)),fbm(uv*.95+vec2(5.2-t*.4,1.3+t*.8)));
  float f=fbm(uv*vec2(1.0,1.35)+q*2.1+vec2(-t*.5,2.4));
  float g=fbm(uv*1.9+q.yx*1.6+vec2(8.1,t*.6));
  float v=smoothstep(.36,.50,f)*.5+smoothstep(.50,.62,f)*.5; // dos mesetas con borde definido
  v=mix(v,1.-v,smoothstep(.60,.68,g)*.55);                   // pliegues que cruzan la forma
  float cols=smoothstep(.28,.42,n.x)*smoothstep(180.,310.,top);
  float head=smoothstep(.40,.28,n.x)*smoothstep(410.,310.,top);
  float low=smoothstep(540.,700.,top)*.9;    // de ahí para abajo está la tabla, a todo el ancho
  float safe=uRes.x<921. ? .85 : max(max(cols,head*.8),low);
  gl_FragColor=vec4(v*mix(1.,.5,safe),0.,0.,1.);
}`;
const LINES_PRINT = `${COMMON}
uniform float uDpr; uniform float uRows; uniform sampler2D uForm;
uniform vec3 uBase; uniform vec3 uInk; uniform vec3 uDeep;
void main(){
  vec2 px=gl_FragCoord.xy/uDpr;
  float v=texture2D(uForm,px/uRes).r;
  float edge=abs(sin(v*6.28318));           // 1 en los bordes de las formas, 0 en los tres planos
  float line=cos(px.y/${PERIOD}.*6.28318)*.5;
  float grain=hash(floor(px*.8))-.5;
  v+=line*(.17+.12*edge)+grain*(.07+.30*edge);
  vec3 c=v<.5 ? mix(uDeep,uBase,clamp(v*2.,0.,1.)) : mix(uBase,uInk,clamp(v*2.-1.,0.,1.));
  gl_FragColor=vec4(c,1.);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export const MIA_BASE = "#C4668F";

export default function MiaShader({ base = MIA_BASE, ink = "#EDA9B0", deep = "#A94C7C", seed = 0, print = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return undefined;
    const compile = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
    const program = (frag) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
      gl.bindAttribLocation(p, 0, "p");
      gl.linkProgram(p);
      return p;
    };
    const form = program(print ? FORM_PRINT : FORM), lines = program(print ? LINES_PRINT : LINES);
    if (![form, lines].every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return undefined; // queda el color plano del CSS
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    const uf = { res: gl.getUniformLocation(form, "uRes"), tex: gl.getUniformLocation(form, "uTex"), t: gl.getUniformLocation(form, "uT") };
    const ul = Object.fromEntries(["uRes", "uDpr", "uRows", "uT", "uBase", "uInk", "uDeep"].map((n) => [n, gl.getUniformLocation(lines, n)]));
    gl.useProgram(lines);
    gl.uniform3fv(ul.uBase, rgb(base));
    gl.uniform3fv(ul.uInk, rgb(ink));
    gl.uniform3fv(ul.uDeep, rgb(deep));
    let tw = 1, th = 1;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = -1e9, visible = false;
    const t0 = performance.now();
    const draw = (now) => {
      const t = 40 + seed + (still ? 0 : (now - t0) / 1000);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, tw, th);
      gl.useProgram(form);
      gl.uniform1f(uf.t, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.useProgram(lines);
      gl.uniform1f(ul.uT, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return;
      last = now;
      draw(now);
    };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
    const sync = () => { stop(); if (visible && !document.hidden && !still) raf = requestAnimationFrame(loop); };
    const size = () => {
      // print cubre un bloque muy alto: se limita a unos 5 millones de píxeles
      const cap = print ? Math.max(1, Math.sqrt(5e6 / Math.max(1, cv.clientWidth * cv.clientHeight))) : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, cap);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const cw = w / dpr, ch = h / dpr;
      tw = Math.ceil(cw / 3); th = Math.ceil(ch / PERIOD);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.useProgram(form);
      gl.uniform2f(uf.res, cw, ch);
      gl.uniform2f(uf.tex, tw, th);
      gl.useProgram(lines);
      gl.uniform2f(ul.uRes, cw, ch);
      gl.uniform1f(ul.uDpr, dpr);
      gl.uniform1f(ul.uRows, th);
      draw(performance.now());
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: "100px" });
    io.observe(cv);
    document.addEventListener("visibilitychange", sync);
    size();
    return () => { stop(); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [base, ink, deep, seed, print]);
  return <canvas ref={ref} className="mia-shader" aria-hidden="true" />;
}
