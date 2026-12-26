{
"use strict";
/* ===== Everything you may need to change ===== */
const EVENT = {
  date: "2027-01-16",
  time: "19:00",                    // start, 24h; null hides the time everywhere
  end: "23:00",                     // finish, 24h, same evening
  map: "https://maps.app.goo.gl/Meo9ND3Mr6ZNUEe36",
  title: "زفاف محمد وخلود",
  place: "قاعة لامور، طريق المنصورية، الهرم، الجيزة"
};
/* ============================================= */

const $ = id => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => (x = clamp(x), x * x * (3 - 2 * x)), mix = (a, b, t) => a + (b - a) * t;
const DPR = Math.min(devicePixelRatio || 1, 2.5);
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

/* ---------- date, countdown, links ---------- */
const start = new Date(EVENT.date + "T" + (EVENT.time || "00:00") + ":00+02:00"), dayEnd = new Date(+new Date(EVENT.date + "T00:00:00+02:00") + 30 * 36e5);
{
  const [y, m, d] = EVENT.date.split("-").map(Number), wd = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const mo = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"][m - 1];
  let t = `${wd} ${ar(d)} ${mo} ${ar(y)}`;
  const clock = x => { const [h, mi] = x.split(":").map(Number); return ar(h % 12 || 12) + (mi ? ":" + ar(String(mi).padStart(2, 0)) : ""); };
  if (EVENT.time) t += `\nمن ${clock(EVENT.time)} إلى ${clock(EVENT.end)} مساءً`;
  document.querySelectorAll("[data-date]").forEach(e => e.textContent = t);
  const z = x => x.toISOString().replace(/[-:]|\.\d+/g, ""), day = x => new Date(Date.UTC(y, m - 1, d + x)).toISOString().slice(0, 10).replace(/-/g, "");
  const dates = EVENT.time ? z(start) + "/" + z(new Date(EVENT.date + "T" + EVENT.end + ":00+02:00")) : day(0) + "/" + day(1);
  $("gcal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(EVENT.title) + "&dates=" + dates + "&location=" + encodeURIComponent(EVENT.place) + "&details=" + encodeURIComponent(EVENT.map);
  $("map").href = EVENT.map;
  $("timer").innerHTML = ["يوم", "ساعة", "دقيقة", "ثانية"].map(u => `<div><span></span><small>${u}</small></div>`).join("");
}
const cells = [...$("timer").querySelectorAll("span")];
function tick() {
  const left = Math.floor((start - Date.now()) / 1000);
  if (left <= 0) {
    $("timer").hidden = true; $("timer").style.display = "none"; $("gcal").hidden = true; $("gcal").style.display = "none";
    const today = Date.now() < dayEnd;
    $("cd-title").textContent = today ? "الليلة ليلتنا" : "وبدأت الحكاية";
    if (!today) $("bye").textContent = "شكرًا لكل من شاركنا فرحتنا";
    return;
  }
  [left / 86400, left / 3600 % 24, left / 60 % 60, left % 60].forEach((v, i) => { const t = ar(i ? String(Math.floor(v)).padStart(2, 0) : Math.floor(v)); if (cells[i].textContent !== t) cells[i].textContent = t; });
}
tick(); setInterval(tick, 1000);

/* ---------- the moon, in its true phase ---------- */
function drawMoon(cv, img, lit, waxing, px, tilt = 0) {
  const s = cv.width = cv.height = Math.round(px * DPR), c = cv.getContext("2d"), r = s / 2 - 1;
  c.translate(s / 2, s / 2); c.rotate(tilt);
  c.fillStyle = "#4a3a5c"; c.beginPath(); c.arc(0, 0, r * .985, 0, 7); c.fill();
  if (img) { c.globalAlpha = .16; c.drawImage(img, -r, -r, 2 * r, 2 * r); c.globalAlpha = 1; }
  const k = waxing ? 1 : -1, e = 1 - 2 * lit;
  c.beginPath();
  for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + Math.PI * i / 40; c.lineTo(k * r * Math.cos(a), r * Math.sin(a)); }
  for (let i = 40; i >= 0; i--) { const a = -Math.PI / 2 + Math.PI * i / 40; c.lineTo(k * r * e * Math.cos(a), r * Math.sin(a)); }
  c.closePath(); c.save(); c.clip();
  if (img) c.drawImage(img, -r, -r, 2 * r, 2 * r); else { c.fillStyle = "#fbe9dc"; c.fillRect(-r, -r, 2 * r, 2 * r); }
  c.globalCompositeOperation = "soft-light"; c.fillStyle = "#ffd9b8"; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
const [EY, EM, ED] = EVENT.date.split("-").map(Number);
{
  const first = (new Date(Date.UTC(EY, EM - 1, 1)).getUTCDay() + 1) % 7;           // week starts on Saturday
  $("cal").innerHTML = "سحنثرخج".split("").map(x => `<b>${x}</b>`).join("") + SKY.phases.map((_, i) => `<div${i + 1 === ED ? ' class="day16"' : ""}${i ? "" : ` style="grid-column:${first + 1}"`}><canvas></canvas><span>${ar(i + 1)}</span></div>`).join("");
}
function moons(img) {
  $("cal").querySelectorAll("canvas").forEach((c, i) => drawMoon(c, img, SKY.phases[i][0], SKY.phases[i][1], 46));
  const [f, w] = SKY.phases[ED - 1];
  drawMoon($("moon"), img, f, w, 190, .26); drawMoon($("domemoon"), img, f, w, 44, SKY.limb);
  const m = $("domemoon").style; m.width = m.height = "8%"; m.inset = "auto"; m.left = (SKY.moon[0] * 50 + 46) + "%"; m.top = (SKY.moon[1] * 50 + 46) + "%";
}
moons(null); load("assets/moon.webp").then(i => i && moons(i));

/* ---------- constellations ---------- */
{
  const N = { Ori: "الجبّار", Tau: "الثور", Gem: "التوأمان", And: "المرأة المسلسلة", Cas: "ذات الكرسي", Per: "برشاوس", Aur: "ممسك الأعنّة", Peg: "الفرس الأعظم" };
  const at = { Ori: [-.60, .20], Tau: [-.12, .27], Gem: [-.66, -.24], And: [.36, -.17], Cas: [.14, -.42], Per: [-.1, -.2], Aur: [-.36, -.32], Peg: [.62, .02] };
  $("lines").innerHTML = Object.entries(SKY.lines).map(([k, s]) => `<g data-k="${k}"><path d="${s.map(l => `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`).join("")}"/>${N[k] ? `<text x="${at[k][0]}" y="${at[k][1]}">${N[k]}</text>` : ""}</g>`).join("")
    + `<text class="fix" x="${SKY.moon[0] + .02}" y="${SKY.moon[1] + .165}">القمر</text><text class="fix" x="${SKY.saturn[0] + .1}" y="${SKY.saturn[1] + .08}">زحل</text><circle cx="${SKY.saturn[0]}" cy="${SKY.saturn[1]}" r=".014" fill="#ffd7a8"/>`
    + [["شمال", 0, -.925], ["جنوب", 0, .965], ["شرق", -.90, .02], ["غرب", .90, .02]].map(d => `<text class="fix dir" x="${d[1]}" y="${d[2]}">${d[0]}</text>`).join("");
  const pick = k => { $("lines").querySelectorAll("g").forEach(g => g.classList.toggle("on", g.dataset.k === k)); $("chips").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k)); };
  $("chips").innerHTML = Object.entries(N).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join("");
  $("chips").onclick = e => e.target.dataset.k && pick(e.target.dataset.k);
  pick("Ori");
}

/* ---------- painted sky: sunset, night, dawn ---------- */
const skyDraw = (() => {
  const cv = $("sky"), gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return () => {};
  const fs = `precision highp float;uniform vec2 R;uniform float T,P,H;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  vec3 tri(vec3 a,vec3 b,vec3 c){return P<1.?mix(a,b,P):mix(b,c,P-1.);}
  void main(){
    vec2 q=gl_FragCoord.xy/R;float asp=R.x/R.y;float y=(q.y-H)/(1.-min(H,.6));float x=(q.x-.5)*asp;
    vec3 ze=tri(vec3(.235,.135,.34),vec3(.050,.028,.105),vec3(.60,.53,.72));
    vec3 mi=tri(vec3(.66,.32,.41),vec3(.125,.068,.215),vec3(.92,.70,.735));
    vec3 ho=tri(vec3(.985,.655,.47),vec3(.32,.20,.37),vec3(1.,.855,.765));
    float u=clamp(y,0.,1.);
    vec3 c=mix(ho,mi,smoothstep(0.,.42,u));c=mix(c,ze,smoothstep(.34,1.05,u));
    float dusk=max(0.,1.-P*1.6),dawn=max(0.,P-1.),night=1.-abs(P-1.);
    vec2 s=vec2(-.05,.158-P*.45);vec2 d=vec2(x,(q.y-H)*1.)-s;float r=length(d);
    c+=dusk*(vec3(1.,.52,.26)*.30*exp(-r*4.)+vec3(1.,.72,.45)*.34*exp(-r*11.));
    vec2 cp=vec2(x*1.35+T*.006,y*4.6-T*.002);float w=fbm(cp+fbm(cp*1.4+3.)*1.3);
    float band=smoothstep(-.02,.16,y)*smoothstep(1.25,.45,y);
    float cl=smoothstep(.47,.80,w)*band;float lit=smoothstep(.47,.60,w)-smoothstep(.62,.88,w);
    vec3 cc=tri(vec3(1.,.60,.50),vec3(.22,.13,.31),vec3(1.,.86,.82));vec3 cs=tri(vec3(.45,.21,.36),vec3(.075,.045,.15),vec3(.83,.62,.70));
    c=mix(c,mix(cs,cc,clamp(lit+.35*exp(-r*2.)*dusk,0.,1.)),cl*tri(vec3(.80),vec3(.55),vec3(.75)).x);
    c=mix(c,vec3(1.,.95,.83),smoothstep(0.,.35,dusk)*smoothstep(.046,.0425,r)*(1.-cl*.6));
    float mw=exp(-pow((x*.8+(q.y-.55)*.75+.1)*3.1,2.));c+=night*night*mw*(.035+.13*pow(fbm(vec2(x,q.y)*5.+9.),2.))*vec3(.95,.68,.95);
    c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {};
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(pr, k), uR = U("R"), uT = U("T"), uP = U("P"), uH = U("H");
  let q = .62;                                                   // the sky is soft, so it is painted small and stretched
  return (t, P, H, size, slow) => {
    if (slow && q > .3) { q *= .8; size = true; }
    if (size) { cv.width = Math.min(720, Math.max(1, innerWidth * q)); cv.height = Math.max(1, cv.width * innerHeight / innerWidth); gl.viewport(0, 0, cv.width, cv.height); }
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t); gl.uniform1f(uP, P); gl.uniform1f(uH, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
})();

/* ---------- one set of stars that becomes everything ---------- */
const N = SKY.stars.length, rnd = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 | 0, (s >>> 0) / 4294967296))(77);
const form = {};                                                 // each: Float32Array of x,y (0..1 in its box), size, brightness
{
  const mk = f => { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set(f(i), i * 4); return a; };
  form.free = mk(() => [rnd(), rnd() ** 1.2 * .86, .8 + 2.4 * rnd() ** 5, .25 + .75 * rnd()]);
  form.chart = mk(i => { const s = SKY.stars[i]; return [s[0] / 2 + .5, s[1] / 2 + .5, clamp(4.7 - s[2] * .78, .8, 5.6), clamp(1.15 - s[2] * .15, .3, 1)]; });
  form.loop = mk(i => [i / N, (rnd() + rnd() + rnd() - 1.5) * .13, .9 + 2 * rnd() ** 3, .35 + .65 * rnd()]);
  const K = 30; form.hall = mk(i => { const k = i % K, len = .42 + .5 * Math.abs(Math.sin(k * 2.4)) , j = Math.floor(i / K) / Math.ceil(N / K); return [(k + .5) / K, j * len, j > .94 ? 8 : 1.15, j > .94 ? 1 : .42]; });
  form.names = form.free;
}
const spark = (() => {
  const cv = $("sparks"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, "attribute vec4 a;uniform vec2 R;uniform float D;varying float v;void main(){v=a.w;gl_Position=vec4(a.xy/R*vec2(2,-2)+vec2(-1,1),0,1);gl_PointSize=a.z*D*3.4;}"],
    [gl.FRAGMENT_SHADER, "precision mediump float;varying float v;uniform vec3 C;void main(){float r=length(gl_PointCoord-.5)*2.;float g=smoothstep(.36,.1,r)+.36*pow(max(0.,1.-r),2.4);g*=v;gl_FragColor=vec4(mix(C,vec3(1),smoothstep(.4,0.,r)*.6)*g,g*.55);}"]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(pr, o); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); const buf = new Float32Array(N * 4); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
  const l = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "R"), uD = gl.getUniformLocation(pr, "D"), uC = gl.getUniformLocation(pr, "C");
  return { buf, draw(size, w, h, col) {
    if (size) { cv.width = w * DPR; cv.height = h * DPR; gl.viewport(0, 0, cv.width, cv.height); }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(uR, w, h); gl.uniform1f(uD, DPR); gl.uniform3fv(uC, col); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf); gl.drawArrays(gl.POINTS, 0, N); } };
})();
if (!spark) { // no WebGL: draw the chart's stars plainly
  $("lines").insertAdjacentHTML("afterbegin", SKY.stars.map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${clamp(.013 - s[2] * .0022, .002, .016)}" fill="#fff1e4"/>`).join(""));
}

/* ---------- the names, lettered once and sampled by the stars ---------- */
function letter() {
  const cv = $("names"), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
  cv.width = w * DPR; cv.height = h * DPR; const c = cv.getContext("2d"); c.scale(DPR, DPR); c.direction = "rtl"; c.textAlign = "center";
  const g = c.createLinearGradient(0, h * .1, w * .4, h); g.addColorStop(0, "#fffaf3"); g.addColorStop(.5, "#ffe6d6"); g.addColorStop(1, "#ffc4b0"); c.fillStyle = g; c.shadowColor = "#4a1730aa"; c.shadowBlur = 20 * DPR; c.shadowOffsetY = 3 * DPR;
  const f = s => c.font = `700 ${s}px Ruqaa, Amiri, serif`;
  f(w * .355); c.fillText("محمد", w * .62, h * .43); f(w * .21); c.fillText("و", w * .20, h * .53); f(w * .355); c.fillText("خلود", w * .44, h * .87);
  const d = c.getImageData(0, 0, cv.width, cv.height).data, P = [], st = Math.max(2, Math.round(DPR * 1.6));
  for (let y = 0; y < cv.height; y += st) for (let x = 0; x < cv.width; x += st) if (d[(y * cv.width + x) * 4 + 3] > 235) P.push(x / cv.width, y / cv.height);
  if (P.length > 200) { const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const k = Math.floor(rnd() * P.length / 2) * 2; a.set([P[k], P[k + 1], .9 + 1.5 * rnd() ** 3, .5 + .5 * rnd()], i * 4); } form.names = a; }
}

/* ---------- the journey: what each stop looks like ---------- */
const stops = [
  { id: "hero", ph: 0, land: 0, form: "names", box: "names", a: 1, c: [1, .86, .74] },
  { id: "verse", ph: .55, land: 1, form: "free", a: .55, c: [1, .84, .78] },
  { id: "invite", ph: .85, land: 1, form: "loop", box: "loop", a: 1, c: [1, .78, .68] },
  { id: "chart", ph: 1, land: 1, form: "chart", box: "dome", a: 1, c: [1, .90, .86] },
  { id: "date", ph: 1, land: 1, form: "free", a: .6, c: [1, .84, .82] },
  { id: "count", ph: 1, land: 0, form: "free", a: .8, c: [1, .88, .84] },
  { id: "hall", ph: 1, land: 1, form: "hall", box: "strands", a: 1, c: [1, .72, .48] },
  { id: "dawn", ph: 2, land: 0, form: "free", a: 0, c: [1, .9, .8] }
];
let intro = 0, opened = 0, W = 0, H = 0, sized = true, last = 0, slow = 0, tops = [];
const land = $("land"), lands = [...land.children];
function measure() { W = innerWidth; H = innerHeight; tops = stops.map(s => $(s.id).offsetTop); sized = true; }
function place(s, i, t, out) {                                   // where star i sits in formation s, in screen pixels
  const f = form[s.form], k = i * 4; let x = f[k], y = f[k + 1], z = f[k + 2], b = f[k + 3];
  if (s.form === "free") { x *= W; y *= H; }
  else {
    const r = s.r;
    if (s.form === "loop") { const a = (x + t * .012) * Math.PI * 2, q = 1 + Math.sin(a) ** 2; const cx = Math.cos(a) / q, cy = Math.sin(a) * Math.cos(a) / q; x = .5 + cx * .47 + y * .32 * Math.sin(a * 3); y = .5 + cy * 1.05 + y; b *= .55 + .45 * Math.sin(a * 2 - t * .9) ** 2; }
    if (s.form === "hall") x += Math.sin(t * .5 + x * 21) * .004 * y;
    x = r.left + x * r.width; y = r.top + y * r.height;
  }
  out[0] = x; out[1] = y; out[2] = z; out[3] = b * s.a;
}
const A = [0, 0, 0, 0], B = [0, 0, 0, 0];
function frame(ms) {
  const t = ms / 1000, dt = ms - last; last = ms;
  if (dt > 40 && dt < 400) slow++; else if (slow > 0) slow -= .25;
  const mid = scrollY + H * .5; let i = 0; while (i < stops.length - 1 && tops[i + 1] + H * .5 < mid) i++;
  const nx = Math.min(i + 1, stops.length - 1), m = i === nx ? 0 : smooth((mid - (tops[nx] - H * .5)) / H * 1.0 - 0), a = stops[i], b = stops[nx];
  let ph = mix(a.ph, b.ph, m), up = mix(a.land, b.land, m);
  if (a.id === "hero") up = smooth(m * 1.15);
  const lh = land.offsetHeight, drop = up * lh * 1.02; land.style.transform = `translate3d(0,${drop}px,0)`; land.style.visibility = up > .985 ? "hidden" : "visible";
  lands[0].style.opacity = ph < 1 ? 1 : 0; lands[1].style.opacity = ph < 1 ? smooth(ph * 1.7) : 1; lands[2].style.opacity = ph > 1 ? smooth((ph - 1) * 1.15) : 0;
  const hor = (lh * .32 - drop) / H;
  if (slow > 45) { skyDraw(t, ph, hor, sized, true); slow = 0; } else skyDraw(t, ph, hor, sized);
  if (spark) {
    if (opened && intro < 1) intro = calm ? 1 : clamp((ms - opened) / 2600);
    for (const s of [a, b]) if (s.box) s.r = $(s.box).getBoundingClientRect();
    const o = spark.buf, day = smooth(ph / .5);
    for (let j = 0; j < N; j++) {
      const st = (j * .618034) % 1, mm = smooth(m * 1.7 - st * .7), k = j * 4;       // stars leave one after another
      place(a, j, t, A);
      if (mm > 0) { place(b, j, t, B); const arc = Math.sin(mm * Math.PI); A[0] = mix(A[0], B[0], mm) + arc * Math.sin(j) * 46; A[1] = mix(A[1], B[1], mm) + arc * Math.cos(j * 1.7) * 46; A[2] = mix(A[2], B[2], mm); A[3] = mix(A[3], B[3], mm); }
      if (intro < 1) { const e = smooth(intro * 1.8 - st * .8), f = form.free, g = j * 4; A[0] = mix(f[g] * W, A[0], e); A[1] = mix(H * (.72 + .3 * f[g + 1]), A[1], e) - Math.sin(e * Math.PI) * 60; A[3] *= Math.min(1, intro * 5); }
      else if (i === 0) A[3] *= mix(.34, 1, clamp(m * 5));                             // once the lettering is lit, the stars only shimmer on it
      o[k] = A[0]; o[k + 1] = A[1]; o[k + 2] = A[2]; o[k + 3] = A[3] * (calm ? 1 : .72 + .28 * Math.sin(t * (1 + st * 2.2) + j * 2.3));
    }
    const c = [0, 1, 2].map(q => mix(a.c[q], b.c[q], m)); spark.draw(sized, W, H, c);
  }
  $("names").style.opacity = "";
  sized = false;
  requestAnimationFrame(frame);
}
/* ---------- music ---------- */
const music = $("music"), snd = $("sound"); music.volume = .7;
music.onplay = () => snd.setAttribute("aria-pressed", "true"); music.onpause = () => snd.setAttribute("aria-pressed", "false");
snd.onclick = () => music.paused ? music.play().catch(() => {}) : music.pause();
document.addEventListener("visibilitychange", () => {              // quiet when the guest leaves, back when they return
  if (document.hidden && !music.paused) { music.pause(); music.dataset.back = 1; }
  else if (!document.hidden && music.dataset.back) { delete music.dataset.back; music.play().catch(() => {}); }
});

/* ---------- the bow and the doors ---------- */
const gate = $("gate"), bow = $("bow").getContext("2d"), FR = 28, COL = 7; let sheet = null;
const bowFrame = i => { if (!sheet) return; const w = sheet.width / COL, h = sheet.height / (FR / COL); bow.clearRect(0, 0, 460, 766); bow.drawImage(sheet, (i % COL) * w, Math.floor(i / COL) * h, w, h, 0, 0, 460, 766); };
function petals() {
  if (calm) return;
  for (let i = 0; i < 16; i++) { const d = document.createElement("span"), s = 20 + rnd() * 26; d.className = "petal"; d.style.cssText = `left:${rnd() * 100}%;width:${s}px;--dx:${(rnd() - .5) * 46}vw;animation-duration:${7 + rnd() * 7}s;animation-delay:${rnd() * 5}s`; const im = new Image(); im.src = `assets/petal${1 + i % 2}.webp`; im.alt = ""; d.append(im); d.onanimationend = e => e.target === d && d.remove(); document.body.append(d); }
}
function open(quick) {
  if (gate.classList.contains("opening")) return;
  gate.classList.add("opening"); $("main").inert = false; scrollTo(0, 0); gate.tabIndex = -1;
  if (!quick) music.play().catch(() => {});
  const go = calm || quick; let t0 = 0;
  const run = t => { t0 ||= t; const k = (t - t0) / 1350; bowFrame(Math.min(FR - 1, Math.floor(k * FR))); if (k < 1) requestAnimationFrame(run); else $("bow").style.visibility = "hidden"; };
  requestAnimationFrame(run);
  if (go) gate.style.display = "none";
  setTimeout(() => { document.body.classList.add("open"); measure(); opened = performance.now(); setTimeout(() => $("names").classList.add("on"), go ? 0 : 2000); petals(); }, go ? 0 : 3000);
  setTimeout(() => gate.remove(), 5200);
}
gate.onclick = () => open(false);

/* ---------- start ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".rise").forEach(e => io.observe(e));
const ro = new ResizeObserver(measure); ro.observe($("main"));
let vw = innerWidth; addEventListener("resize", () => { measure(); if (innerWidth !== vw) { vw = innerWidth; letter(); } });
history.scrollRestoration = "manual";
measure();
(document.fonts ? Promise.all([document.fonts.load("700 40px Ruqaa", "محمد"), document.fonts.ready]) : Promise.resolve()).finally(letter);
Promise.all([load("assets/bow.webp"), load("assets/wall.webp"), load("assets/door.webp")]).then(([s]) => { sheet = s; bowFrame(0); gate.classList.add("ready"); music.preload = "auto"; if (location.hash === "#open") open(true); });
requestAnimationFrame(frame);
}
