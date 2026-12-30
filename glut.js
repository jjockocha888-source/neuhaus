// Bewegte Kartengrafik: Liegt die Maus auf einer Karte, erwacht das Bild hinter dem Instrument.
// Welche Bewegung eine Karte bekommt, steht in produkte.js (Eintrag „bewegung“):
//   feuer = lodernde Flammen, pegel = tanzende Balken, welle = wandernde Schwingung,
//   zacken = zuckende Spitzen, ring = glühender Schädelring (gilt, wenn nichts eingetragen ist)
// Zu jeder Grafik mit Glut gehört ein Bild "bilder/glut-….webp": nur die leuchtenden Teile auf Schwarz.
(function () {
  if (!matchMedia("(hover: hover)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const BILD_B = 506, BILD_H = 1152, LAGE = 0.52; // Maße der Kartengrafik, senkrechte Lage wie in style.css
  const ARTEN = { feuer: 0, pegel: 1, welle: 2, zacken: 3, ring: 4 };

  const flaeche = document.createElement("canvas");
  flaeche.className = "vorschau-karte glut-flaeche";
  const funkenFlaeche = document.createElement("canvas");
  funkenFlaeche.className = "glut-funken";
  const gl = flaeche.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  const stift = funkenFlaeche.getContext("2d");
  if (!gl || !stift) return;

  const ECKEN = "attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }";
  const FARBEN = `
precision highp float;
varying vec2 v;
uniform sampler2D bild, glut;
uniform float t, k, art, v0, vh, ende;   // Zeit, Stärke 0–1, Bewegungsart, Bildausschnitt, 1 = vor dem Namen auslaufen
float h(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float w(vec2 p){ float s = 0., a = .5; for (int i=0;i<4;i++){ s += a*n(p); p = p*2.03+17.1; a *= .5; } return s; }
vec3 g(vec2 u){ return texture2D(glut, clamp(u, .001, .999)).rgb; }
vec3 flamme(float x){ return vec3(1.35, .72, .2)*x + vec3(.9, .75, .45)*x*x*x; }
void main(){
  vec2 u = vec2(v.x, v0 + v.y*vh);
  vec2 q = vec2(u.x*506., u.y*1152.);        // Bildpunkte der Vorlage
  vec3 alt = texture2D(bild, u).rgb;
  vec3 ruhe = art < 3.5 ? g(u) : vec3(0.);
  vec3 papier = max(alt - ruhe, 0.);
  vec3 neu = vec3(0.);
  float mitte = 566.;                        // Höhe der Mittellinie
  if (art < .5) {                            // Feuer
    float d = mitte - q.y;                   // über der Linie positiv
    float hoch = clamp(abs(d)/170., 0., 1.);
    float zug = w(vec2(q.x*.022, q.y*.012 + t*1.5));
    float quer = w(vec2(q.x*.018 + 40., q.y*.02 + t*2.1));
    float streck = 1. + k*(1.1*(n(vec2(q.x*.02, t*1.9)) - .42) + .5*(n(vec2(q.x*.06, t*3.7)) - .5));
    vec2 r = vec2(q.x + k*(quer-.47)*95.*hoch, mitte - d/max(streck, .5) + k*(zug-.47)*60.*hoch);
    neu = g(r/vec2(506., 1152.))*(1. + k*(.75*n(vec2(q.x*.015, t*5.)) - .1));
    float s = clamp(d/215., 0., 1.);         // frei gezeichnete Flammenzungen
    float z = w(vec2(q.x*.026 + .6*quer, q.y*.0125 + t*2.3));
    float zunge = smoothstep(.34 + s*.42, .74 + s*.42, z + .10)*step(0., d)*smoothstep(0., .1, s);
    neu += k*flamme(zunge)*.85;
    neu += k*vec3(.34, .13, .02)*exp(-abs(d)/120.)*(.6 + .6*n(vec2(t*6., 3.)));
  } else if (art < 1.5) {                    // Pegelbalken
    float sp = floor(q.x/5.);
    float a = n(vec2(sp*.35, t*5.5))*.9 + n(vec2(sp*1.7, t*9.))*.7;
    float takt = pow(.5 + .5*cos(t*6.283*1.05), 6.);
    float hub = mix(1., .3 + a*1.15 + takt*.45, k);
    float d = q.y - mitte;
    neu = g(vec2(u.x, (mitte + d/hub)/1152.))*(1. + k*(.25 + .7*takt));
    neu += k*vec3(.3, .14, .02)*exp(-abs(d)/70.)*(.4 + takt);
  } else if (art < 2.5) {                    // Schwingung
    float a = 24.*sin(q.x*.0165 - t*2.6) + 13.*sin(q.x*.031 + t*1.7);
    neu = g(vec2(u.x, (q.y + k*a)/1152.));
    neu += k*.55*g(vec2(u.x, (q.y - a*1.5 + 10.)/1152.));
    neu += k*.32*g(vec2(1. - u.x, (q.y + a*1.9 - 16.)/1152.));
    float puls = pow(.5 + .5*sin(q.x*.02 - t*5.), 8.);
    neu *= 1. + k*(.15 + 1.5*puls);
  } else if (art < 3.5) {                    // Zacken
    float tick = floor(t*11.);
    float sp = floor(q.x/9.);
    float a = n(vec2(sp*.6, t*8.));
    float hub = mix(1., .4 + 1.25*a + .7*step(.86, h(vec2(sp, tick))), k);
    float d = q.y - mitte;
    float zeile = floor(q.y/7.);
    float ruck = step(.9, h(vec2(zeile, tick)))*(h(vec2(zeile, tick + 7.)) - .5)*70.*k;
    vec2 r = vec2((q.x + ruck)/506., (mitte + d/hub)/1152.);
    neu = g(r)*(1. + k*(.2 + .8*step(.8, h(vec2(tick, 2.)))));
    neu += k*.4*g(r + vec2(.014, 0.))*vec3(1., .35, .1);
  } else {                                   // Schädelring glüht
    vec2 c = q - vec2(253., 581.);
    float rad = length(c), win = atan(c.y, c.x);
    float hell = smoothstep(.17, .27, dot(alt, vec3(.34)));
    float zone = smoothstep(214., 190., rad);
    float lauf = pow(.5 + .5*cos(win - t*2.2), 4.) + .8*pow(.5 + .5*cos(win + 2.4 + t*1.3), 7.);
    float glimm = smoothstep(.35, .7, w(q*.03 + vec2(0., t*.9)));
    neu = k*zone*hell*flamme(.10 + .85*lauf*(.3 + .9*glimm));
    float s = clamp((800. - 50.*ende - q.y)/330., 0., 1.);  // Flammen schlagen von unten hoch
    float quer = w(vec2(q.x*.018 + 40., q.y*.02 + t*2.1));
    float z = w(vec2(q.x*.032 + 1.1*quer, q.y*.011 + t*2.2));
    float zunge = smoothstep(.36 + .36*s, .72 + .36*s, z + .06);
    neu += k*flamme(zunge*zunge)*.9*(1. - .6*s);
    neu += k*vec3(.10, .035, .0)*(1. - s);
  }
  neu *= 1. - k*.35*smoothstep(.24, .06, v.y);   // hinter der Kopfzeile ruhiger, damit sie lesbar bleibt
  neu *= 1. - k*ende*smoothstep(.76, .89, v.y);  // darunter steht der Name: dort bewegt sich nichts
  vec3 f = papier*(1. + k*.12*(1. - ende*smoothstep(.76, .89, v.y))) + neu;
  f = mix(f, 1. - exp(-f*1.25), k*.45);
  gl_FragColor = vec4(f, 1.);
}`;

  function teil(art, text) {
    const s = gl.createShader(art);
    gl.shaderSource(s, text); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("glut.js:", gl.getShaderInfoLog(s));
    return s;
  }
  const programm = gl.createProgram();
  gl.attachShader(programm, teil(gl.VERTEX_SHADER, ECKEN));
  gl.attachShader(programm, teil(gl.FRAGMENT_SHADER, FARBEN));
  gl.linkProgram(programm);
  if (!gl.getProgramParameter(programm, gl.LINK_STATUS)) return; // dann bleibt es beim ruhigen Bild
  gl.useProgram(programm);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(programm, "p"), 2, gl.FLOAT, false, 0, 0);
  const wert = {};
  ["bild", "glut", "t", "k", "art", "v0", "vh", "ende"].forEach((name) => { wert[name] = gl.getUniformLocation(programm, name); });
  gl.uniform1i(wert.bild, 0); gl.uniform1i(wert.glut, 1);

  // Bilder erst laden, wenn eine Karte sie wirklich braucht; danach bleiben sie im Speicher
  const texturen = {};
  function textur(adresse) {
    return texturen[adresse] || (texturen[adresse] = new Promise((fertig, fehler) => {
      const b = new Image();
      b.onload = () => {
        const x = gl.createTexture();
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, b);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
          .forEach(([a, c]) => gl.texParameteri(gl.TEXTURE_2D, a, c));
        fertig(x);
      };
      b.onerror = () => { delete texturen[adresse]; fehler(new Error(adresse)); };
      b.src = adresse;
    }));
  }

  let karte = null, art = 0, staerke = 0, ziel = 0, vorher = 0, zeit = 0, takt = 0, funken = [];

  async function an(k) {
    if (karte === k) { ziel = 1; return; }
    aus(true);
    karte = k; ziel = 1;
    const bild = k.querySelector("img.vorschau-karte");
    const glut = k.dataset.glut;
    let a, b;
    try { [a, b] = await Promise.all([textur(bild.getAttribute("src")), glut ? textur(glut) : null]); } catch (e) { if (karte === k) karte = null; return; }
    if (karte !== k || !ziel) { if (karte === k) karte = null; return; }
    if (getComputedStyle(bild).position !== "absolute") { karte = null; return; }
    art = ARTEN[k.dataset.bewegung] ?? ARTEN.ring;
    if (art < 4 && !b) art = ARTEN.ring;
    const br = bild.offsetWidth, ho = bild.offsetHeight, dichte = Math.min(devicePixelRatio || 1, 1.5);
    flaeche.width = Math.round(br*dichte); flaeche.height = Math.round(ho*dichte);
    gl.viewport(0, 0, flaeche.width, flaeche.height);
    const sicht = Math.min(BILD_H, BILD_B*ho/br);
    gl.uniform1f(wert.vh, sicht/BILD_H); gl.uniform1f(wert.v0, LAGE*(BILD_H - sicht)/BILD_H);
    gl.uniform1f(wert.art, art);
    const breit = k.matches("#produkte .breit"); // beim breiten Mixer steht die Grafik allein, ohne Text darauf
    gl.uniform1f(wert.ende, breit ? 0 : 1);
    funkenFlaeche.classList.toggle("frei", breit);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b || a);
    funkenFlaeche.width = br; funkenFlaeche.height = ho;
    funkenFlaeche.style.width = br + "px"; funkenFlaeche.style.height = ho + "px";
    funken = []; staerke = 0; vorher = performance.now();
    malen();
    bild.after(flaeche, funkenFlaeche); // beide liegen hinter Instrument und Schrift
    takt = requestAnimationFrame(runde);
  }

  function aus(sofort) {
    ziel = 0;
    if (!sofort) return;
    cancelAnimationFrame(takt);
    flaeche.remove(); funkenFlaeche.remove();
    karte = null;
  }

  function malen() {
    gl.uniform1f(wert.t, zeit); gl.uniform1f(wert.k, staerke);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function runde(jetzt) {
    const dt = Math.min(.05, Math.max(0, (jetzt - vorher)/1000)); vorher = jetzt;
    zeit = (zeit + dt) % 600;
    staerke += (ziel - staerke)*(1 - Math.exp(-dt*(ziel ? 4.5 : 8)));
    if (!ziel && staerke < .02) { aus(true); return; }
    malen();
    funkenMalen(dt);
    takt = requestAnimationFrame(runde);
  }

  // Funken steigen hinter dem Instrument auf
  function funkenMalen(dt) {
    const b = funkenFlaeche.width, ho = funkenFlaeche.height, viel = art === 0 ? 46 : 20;
    stift.clearRect(0, 0, b, ho);
    if (ziel && funken.length < viel && Math.random() < dt*viel*.8) {
      funken.push({ x: Math.random()*b, y: ho*(.55 + Math.random()*.45), vx: (Math.random() - .5)*16, vy: -(35 + Math.random()*(art === 0 ? 100 : 45)),
        alter: 0, leben: 1 + Math.random()*1.7, r: .6 + Math.random()*1.3, ph: Math.random()*6.3 });
    }
    funken = funken.filter((f) => f.alter < f.leben);
    stift.globalCompositeOperation = "lighter";
    funken.forEach((f) => {
      f.alter += dt; f.x += (f.vx + 22*Math.sin(f.ph + f.alter*5))*dt; f.y += f.vy*dt;
      const hell = Math.sin(Math.PI*Math.min(1, f.alter/f.leben))*staerke*(.7 + .3*Math.sin(f.alter*30 + f.ph));
      stift.fillStyle = `rgba(255,140,30,${(hell*.22).toFixed(3)})`;
      stift.beginPath(); stift.arc(f.x, f.y, f.r*3.2, 0, 6.3); stift.fill();
      stift.fillStyle = `rgba(255,214,130,${hell.toFixed(3)})`;
      stift.beginPath(); stift.arc(f.x, f.y, f.r, 0, 6.3); stift.fill();
    });
  }

  document.querySelectorAll(".vorschau").forEach((k) => {
    k.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") an(k); });
    k.addEventListener("pointerleave", () => { if (karte === k) aus(false); });
    k.addEventListener("focus", () => { if (k.matches(":focus-visible")) an(k); });
    k.addEventListener("blur", () => { if (karte === k) aus(false); });
  });
  flaeche.addEventListener("webglcontextlost", () => aus(true));
})();
