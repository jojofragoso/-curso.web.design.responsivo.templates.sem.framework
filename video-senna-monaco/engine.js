// Motor de animação determinístico: renderAt(t) desenha o quadro do instante t (segundos).
// getEvents() devolve a lista de efeitos sonoros {t, k} calculada a partir das mesmas cenas.
(() => {
  const W = 1080, H = 1920;
  const words = TIMING.words;
  const T = (i) => words[Math.min(i, words.length - 1)].s;
  const TE = (i) => words[Math.min(i, words.length - 1)].e;
  const DUR = TIMING.duration;
  const stage = document.getElementById("stage");
  const grid = document.getElementById("grid");

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const eo = (p) => 1 - Math.pow(1 - clamp(p), 3);            // ease out cubic
  const eio = (p) => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const back = (p) => { p = clamp(p); const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const ZONES = { full: [260, 1640], top: [170, 1000], bottom: [980, 1760] };
  const WHIP = 0.13;          // meia duração do whip pan
  const events = [];
  const ev = (t, k, v) => events.push({ t: +t.toFixed(3), k, v });
  const errors = [];

  // ------------------------------------------------------------------ cenas
  const scenes = SCENES.map((d, k) => {
    const next = SCENES[k + 1];
    const start = k === 0 ? 0 : d.end ? TE(d.w - 1) + 0.25 : T(d.w) - 0.18;
    return { d, k, start, layer: el("div", "scene", stage), updaters: [], next };
  });
  scenes.forEach((s, k) => {
    s.end = k + 1 < scenes.length ? scenes[k + 1].start : DUR;
    s.layer.style.zIndex = 2 + k;
    if (k > 0) ev(s.start - 0.1, "whip");
  });

  // ------------------------------------------------------------- texto
  function buildText(s) {
    const d = s.d, block = el("div", "block" + (d.video ? " on-video" : ""), s.layer);
    let wi = d.w;
    const lines = d.lines.map((ln) => {
      const groups = Array.isArray(ln) ? ln : [ln];
      const line = el("div", "line", block);
      const ws = [];
      groups.forEach((g) => {
        const st = g[0], txt = g.slice(2);
        const ge = el("span", "g", line);
        txt.split(" ").forEach((tok) => {
          const w = el("span", "w st-" + st, ge, tok);
          ws.push({ e: w, i: wi, st, s: T(wi) });
          wi++;
        });
      });
      return { e: line, ws };
    });
    const nextW = s.next ? s.next.w : words.length;
    if (wi !== nextW) errors.push(`cena ${s.k} (palavra ${d.w}): ${wi - d.w} palavras na tela, ${nextW - d.w} no roteiro`);
    s.text = { block, lines };
    lines.forEach((l, li) => {
      l.ws.forEach((w, j) => {
        const big = "BRUI".includes(w.st);
        if (big) ev(w.s, w.st === "I" ? "impact_soft" : "impact");
        else if (j === 0) ev(w.s - 0.04, "swish");
      });
    });
  }

  function layoutText(s) {          // depois das fontes: ajusta largura e mede alturas
    const { lines } = s.text;
    s.layer.style.display = "block"; s.layer.style.transform = "none";
    lines.forEach((l) => {
      l.e.style.fontSize = "100px";
      const a = l.ws[0].e.getBoundingClientRect(), b = l.ws[l.ws.length - 1].e.getBoundingClientRect();
      const w = b.right - a.left;
      const k = Math.min(1.25, 900 / w);
      l.e.style.fontSize = (100 * k).toFixed(2) + "px";
    });
    let acc = 0;
    s.text.cum = [0];
    lines.forEach((l) => { acc += l.e.offsetHeight + parseFloat(getComputedStyle(l.e).marginBottom); s.text.cum.push(acc); });
    s.layer.style.display = "none";
  }

  function renderText(s, t) {
    const { lines, cum, block } = s.text;
    const [z0, z1] = ZONES[s.d.zone || "full"];
    const zc = (z0 + z1) / 2, zh = z1 - z0;
    let n = 0, lastStart = -1e9;
    lines.forEach((l, i) => { if (t >= l.ws[0].s - 0.06) { n = i + 1; lastStart = l.ws[0].s - 0.06; } });
    n = Math.max(1, n);
    const p = eo((t - lastStart) / 0.38);
    const h = lerp(cum[n - 1] || cum[1], cum[n], n === 1 ? 1 : p);
    const sc = Math.min(1, zh / h);
    const top = zc - (h * sc) / 2;
    block.style.transform = `translateY(${top.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    lines.forEach((l, i) => {
      l.e.style.visibility = i < n ? "visible" : "hidden";
      l.ws.forEach((w) => {
        const q = (t - w.s) / (("BRUI".includes(w.st)) ? 0.26 : 0.2);
        const e = w.e;
        if (q <= 0) { e.style.opacity = 0; return; }
        if (q >= 1) {
          const pk = clamp((t - w.s - 0.26) / 0.22);
          const punch = "BRUI".includes(w.st) ? 1 + 0.05 * Math.sin(pk * Math.PI) : 1;
          e.style.opacity = 1; e.style.filter = "none"; e.style.transform = punch === 1 ? "none" : `scale(${punch.toFixed(4)})`;
          if (w.st === "U") e.style.setProperty("--u", eio((t - w.s - 0.3) / 0.35).toFixed(3));
          return;
        }
        const a = eo(q);
        let tr;
        if ("BRUI".includes(w.st)) {
          const dir = hash(w.i) > 0.5 ? 1 : -1;
          tr = `translate(${(dir * (1 - a) * 160).toFixed(1)}px, 0) scale(${lerp(1.45, 1, a).toFixed(3)}) skewX(${(dir * -(1 - a) * 14).toFixed(2)}deg)`;
        } else {
          tr = `translate(0, ${((1 - a) * 55).toFixed(1)}px)`;
        }
        e.style.opacity = clamp(q * 2.2).toFixed(3);
        e.style.filter = `blur(${((1 - a) * ("BRUI".includes(w.st) ? 26 : 14)).toFixed(1)}px)`;
        e.style.transform = tr;
        if (w.st === "U") e.style.setProperty("--u", 0);
      });
    });
  }

  // ------------------------------------------------------------- filmagem
  const NEED = new Set();               // quadros da fonte pedidos (para extrair só o necessário)
  const DRY = /dry/.test(location.search);
  const pending = [];
  function footageInto(vp) { const img = el("img", "", vp); img.decoding = "sync"; return { img }; }
  function setFootage(f, srcT, extraScale, blur, cx = 0.5) {
    const key = `${Math.max(0, Math.round(srcT * 30))}_${Math.round(cx * 100)}`;
    NEED.add(key);
    const src = `assets/frames/f_${key}.jpg`;
    if (!DRY && f.cur !== src) { f.cur = src; f.img.src = src; pending.push(f.img.decode().catch(() => {})); }
    f.img.style.transform = `scale(${extraScale.toFixed(4)})`;
    f.img.style.filter = blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : "none";
  }

  const FROM = { left: [-1300, 0], right: [1300, 0], top: [0, -1500], bottom: [0, 1500], zoom: [0, 0] };
  function buildCard(s, fx) {
    const c = el("div", "card", s.layer);
    Object.assign(c.style, { left: fx.x + "px", top: fx.y + "px", width: fx.w + "px", height: fx.h + "px" });
    const vp = el("div", "vp", c);
    const f = footageInto(vp);
    const tint = el("div", "tint", vp);
    if (fx.tag) el("div", "tag", c, fx.tag);
    const t0 = T(fx.at), tf = fx.freeze != null ? T(fx.freeze) : null;
    ev(t0 - 0.05, "whoosh");
    if (tf) ev(tf, "freeze");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.42;
      if (q <= 0) { c.style.display = "none"; return; }
      c.style.display = "block";
      const a = back(q), b = eo(q);
      const [fx0, fy0] = FROM[fx.from || "left"];
      const zoomIn = fx.from === "zoom" ? lerp(0.15, 1, b) : 1;
      const floatY = Math.sin((t - t0) * 1.3 + fx.x) * 6;
      const rot = fx.rot + (1 - a) * (fx.from === "left" ? -18 : 18);
      c.style.transform = `translate(${((1 - a) * fx0).toFixed(1)}px, ${((1 - a) * fy0 + floatY).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${zoomIn.toFixed(3)})`;
      c.style.filter = q < 1 ? `blur(${((1 - b) * 22).toFixed(1)}px)` : "none";
      let local = t - t0;
      let frozen = false;
      if (tf && t >= tf) { local = tf - t0; frozen = true; }
      const srcT = fx.src + local * (fx.speed || 1);
      const pull = fx.pull ? clamp((t - t0) / 0.7) : 1;
      const zoom = (fx.pull ? lerp(1.3, 1, eo(pull)) : 1) * (1 + 0.04 * (t - t0));
      const blur = fx.pull ? (1 - eo(pull)) * 14 : 0;
      setFootage(f, srcT, zoom + (frozen ? 0.06 * eo((t - tf) / 0.3) : 0), blur);
      tint.style.background = frozen ? `rgba(216,38,28,${(0.55 * eo((t - tf) / 0.25)).toFixed(3)})` : "transparent";
      (f.img || f.ph).style.filter = frozen ? "grayscale(1) contrast(1.2)" : (f.img || f.ph).style.filter;
    });
  }

  // ------------------------------------------------------------- filmagem em tela cheia
  function buildFull(s) {
    const v = s.d.video;
    const box = el("div", "full", s.layer);
    const f = footageInto(el("div", "fv", box));
    el("div", "shade" + (v.dim ? " dim" : ""), box);
    const flash = el("div", "flash", box);
    const segs = [{ t: s.start, src: v.src, speed: v.speed || 1, cx: v.cx ?? 0.5, ramp: v.ramp }]
      .concat((v.cuts || []).map((c) => ({ t: T(c.at) - 0.04, src: c.src, speed: c.speed || v.speed || 1, cx: c.cx ?? 0.5, ramp: c.ramp, cut: true })));
    segs.forEach((g) => g.cut && ev(g.t, "cut"));
    ev(s.start, "eng", s.end - s.start);
    s.updaters.push((t) => {
      let g = segs[0]; segs.forEach((x) => { if (t >= x.t) g = x; });
      const lt = t - g.t, p = (t - s.start) / Math.max(0.5, s.end - s.start);
      let k = lt;
      if (g.ramp) { const [r0, r1, sp] = g.ramp; const a = T(r0) - g.t, b = T(r1) - g.t;   // câmera lenta entre duas palavras
        k = lt < a ? lt : lt < b ? a + (lt - a) * sp : a + (b - a) * sp + (lt - b); }
      const srcT = g.src + Math.max(0, k) * g.speed;
      const zoom = lerp(v.z0 || 1.12, v.z1 || 1.0, eio(p));
      const pull = clamp((t - s.start) / 0.5), cp = g.cut ? clamp(lt / 0.3) : 1;
      setFootage(f, srcT, zoom * lerp(1.2, 1, eo(pull)) * lerp(1.08, 1, eo(cp)), (1 - eo(pull)) * 16 + (v.dim ? 5 : 0), g.cx);
      const fl = Math.max(s.k > 0 ? 0.5 * (1 - clamp((t - s.start) / 0.18)) : 0, g.cut ? 0.35 * (1 - clamp(lt / 0.14)) : 0);
      flash.style.opacity = fl.toFixed(3);
    });
  }
  // ------------------------------------------------------------- fala de piloto: legenda + nome
  function buildSpeaker(s) {
    const d = s.d, sp = d.speaker, nextW = s.next ? s.next.w : words.length;
    const tag = el("div", "spk", s.layer, `<b>${sp.name}</b><span>${sp.role}</span>`);
    const sub = el("div", "subs", s.layer);
    const em = new Set(sp.em || []);
    const chunks = []; let cur = [];
    for (let i = d.w; i < nextW; i++) {
      cur.push(i);
      const end = /[.,:;!?”]$/.test(words[i].w);
      if (cur.length >= 6 || (end && cur.length >= 3) || i === nextW - 1) { chunks.push(cur); cur = []; }
    }
    const built = chunks.map((c) => {
      const box = el("div", "chunk", sub);
      return { t: T(c[0]) - 0.05, box, ws: c.map((i) => ({ i, s: T(i), e: el("span", "sw" + (em.has(i) ? " em" : ""), box, words[i].w.replace(/[“”"]/g, "")) })) };
    });
    built.forEach((c) => ev(c.t, "tick"));
    const t0 = s.start + 0.25;
    ev(t0, "whoosh");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.4;
      tag.style.opacity = clamp(q * 2);
      tag.style.transform = `translateX(${((1 - eo(q)) * -120).toFixed(1)}px)`;
      let a = null; built.forEach((c) => { if (t >= c.t) a = c; });
      built.forEach((c) => { c.box.style.display = c === a ? "block" : "none"; });
      if (!a) return;
      const r = clamp((t - a.t) / 0.18);
      a.box.style.transform = `translateY(${((1 - eo(r)) * 24).toFixed(1)}px)`;
      a.box.style.opacity = r;
      a.ws.forEach((w) => { w.e.classList.toggle("on", t >= w.s - 0.03); });
    });
  }
  function buildReticle(s, fx) {
    const r = el("div", "reticle", s.layer, `<i></i><i></i><i></i><i></i><div class="rl">${fx.label}</div><div class="rs"></div>`);
    Object.assign(r.style, { left: fx.x + "px", top: fx.y + "px", width: fx.w + "px", height: fx.h + "px" });
    const rs = r.querySelector(".rs"), rl = r.querySelector(".rl");
    const t0 = T(fx.at), t1 = fx.until != null ? T(fx.until) : s.end;
    ev(t0, "lock"); [...fx.sub].forEach((_, i) => i % 2 === 0 && ev(t0 + 0.25 + i * 0.03, "type"));
    s.updaters.push((t) => {
      const q = (t - t0) / 0.3;
      const out = clamp((t - t1) / 0.2);
      if (q <= 0 || out >= 1) { r.style.display = "none"; return; }
      r.style.display = "block";
      const jit = q < 1.6 ? Math.sin(t * 70) * 6 * (1 - clamp(q - 0.6)) : Math.sin(t * 2.1) * 8;
      r.style.transform = `translate(${jit.toFixed(1)}px, ${(Math.cos(t * 1.7) * 6).toFixed(1)}px) scale(${lerp(1.6, 1, eo(q)).toFixed(3)})`;
      r.style.opacity = ((q < 1 && Math.floor(t * 30) % 2) ? 0.4 : 1) * (1 - out);
      rl.style.clipPath = `inset(0 ${((1 - eo((t - t0 - 0.15) / 0.3)) * 100).toFixed(1)}% 0 0)`;
      const n = clamp(Math.floor((t - t0 - 0.25) / 0.03), 0, fx.sub.length);
      rs.textContent = fx.sub.slice(0, n) || " ";
      rs.style.visibility = n ? "visible" : "hidden";
    });
  }
  function buildChip(s, fx) {
    const c = el("div", "chip", s.layer, fx.html);
    Object.assign(c.style, { left: fx.x + "px", top: fx.y + "px" });
    const t0 = T(fx.at);
    ev(t0, "pop");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.3;
      c.style.opacity = clamp(q * 2);
      c.style.transform = `translate(-50%,-50%) translateX(${((1 - back(q)) * (fx.from === "right" ? 500 : -500)).toFixed(1)}px)`;
    });
  }

  // ------------------------------------------------------------- contadores
  function fmt(n, th) { const s = String(n); return th ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : s; }
  function buildCounter(s, fx) {
    const c = el("div", "counter", s.layer);
    Object.assign(c.style, { left: fx.x + "px", top: fx.y + "px" });
    const num = el("div", "num", c), lab = el("div", "lab", c, fx.label);
    const t0 = T(fx.at), t1 = T(fx.end);
    const val = (t) => Math.round(fx.to * eio((t - t0) / (t1 - t0)));
    // tiques: um por mudança de valor visível, no máximo um a cada 45 ms
    let last = -1, lt = -1;
    for (let t = t0; t <= t1 + 0.05; t += 1 / 60) { const v = val(t); if (v !== last && t - lt > 0.045) { ev(t, "ratchet"); last = v; lt = t; } }
    ev(t1, "hit");
    s.updaters.push((t) => {
      const q = (t - t0 + 0.25) / 0.35;
      c.style.opacity = clamp(q);
      c.style.transform = `translate(-50%, -50%) scale(${lerp(0.6, 1, back(q)).toFixed(3)})`;
      num.textContent = fx.prefix + fmt(Math.max(0, val(t)), fx.thousands) + fx.suffix;
      const pk = clamp((t - t1) / 0.25);
      num.style.transform = `scale(${(1 + 0.08 * Math.sin(pk * Math.PI)).toFixed(3)})`;
    });
  }

  function buildYear(s, fx) {
    const c = el("div", "year", s.layer);
    Object.assign(c.style, { left: fx.x + "px", top: fx.y + "px" });
    const t0 = T(fx.at), t1 = T(fx.end);
    const val = (t) => Math.round(lerp(fx.from, fx.to, eo((t - t0) / (t1 - t0))));
    let last = -1;
    for (let t = t0; t <= t1; t += 1 / 30) { const v = val(t); if (v !== last) { ev(t, "beep"); last = v; } }
    s.updaters.push((t) => {
      const q = (t - t0 + 0.2) / 0.3;
      c.style.opacity = clamp(q);
      c.style.transform = `translate(-50%, -50%) scale(${lerp(0.7, 1, back(q)).toFixed(3)})`;
      const v = String(val(t));
      c.innerHTML = t >= t1 ? `<span>${v}</span>` : v;
    });
  }

  function buildRing(s, fx) {
    const size = fx.r * 2 + 120;
    const c = el("div", "ring", s.layer);
    Object.assign(c.style, { left: fx.x - size / 2 + "px", top: fx.y - size / 2 + "px", width: size + "px", height: size + "px" });
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", size); svg.setAttribute("height", size);
    c.appendChild(svg);
    const g = document.createElementNS(NS, "g");
    svg.appendChild(g);
    const dots = [];
    for (let i = 0; i < fx.dots; i++) {
      const a = (i / fx.dots) * Math.PI * 2 - Math.PI / 2;
      const d = document.createElementNS(NS, "circle");
      d.setAttribute("cx", size / 2 + Math.cos(a) * fx.r);
      d.setAttribute("cy", size / 2 + Math.sin(a) * fx.r);
      d.setAttribute("r", fx.dots > 60 ? 9 : 12);
      g.appendChild(d); dots.push(d);
    }
    const center = el("div", "center", c);
    const lab = el("div", "lab", center, fx.label), num = el("div", "num", center), sub = el("div", "sub", center, fx.sub);
    const t0 = T(fx.at), t1 = T(fx.end);
    const litAt = (t) => fx.count ? Math.round(fx.lit * eio((t - t0) / (t1 - t0))) : Math.round(fx.dots * eo((t - t0) / 0.7));
    let last = -1, lt = -1;
    for (let t = t0; t <= t1 + 0.8; t += 1 / 60) { const v = litAt(t); if (v !== last && t - lt > 0.04) { ev(t, fx.count ? "ratchet" : "tick"); last = v; lt = t; } }
    ev(fx.count ? t1 : t0 + 0.1, "hit");
    s.updaters.push((t) => {
      const q = (t - t0 + 0.3) / 0.4;
      c.style.opacity = clamp(q);
      c.style.transform = `scale(${lerp(0.5, 1, back(q)).toFixed(3)}) rotate(${((1 - eo(q)) * -40).toFixed(1)}deg)`;
      g.setAttribute("transform", `rotate(${(t * 6).toFixed(2)} ${size / 2} ${size / 2})`);
      const lit = litAt(t);
      dots.forEach((d, i) => d.setAttribute("fill", i < lit ? (fx.count && i === lit - 1 ? "#d8261c" : "#141412") : "rgba(20,20,18,.15)"));
      if (fx.count) num.textContent = String(Math.max(1, Math.round(parseInt(fx.number) * eio((t - t0) / (t1 - t0)))));
      else { num.textContent = fx.number; num.style.transform = `scale(${lerp(1.6, 1, back((t - t0) / 0.4)).toFixed(3)})`; }
    });
  }

  // ------------------------------------------------------------- versus (carros idênticos)
  function buildVersus(s, fx) {
    const make = (x, name, rot, mirror, dt) => {
      const spec = { at: fx.at, src: fx.src, speed: 0.6, x, y: fx.y - 230, w: 430, h: 330, rot, from: mirror ? "right" : "left", tag: name };
      buildCard(s, spec);
      const card = s.layer.lastChild;
      if (mirror) card.querySelector(".vp").style.transform = "scaleX(-1)";
      return card;
    };
    make(50, "SENNA", -4, false);
    make(600, "PROST", 4, true);
    const eq = el("div", "counter", s.layer);
    Object.assign(eq.style, { left: fx.x + "px", top: fx.y - 60 + "px" });
    const n = el("div", "num", eq, "=");
    n.style.fontSize = "220px"; n.style.color = "#d8261c";
    const cap = el("div", "counter", s.layer);
    Object.assign(cap.style, { left: fx.x + "px", top: fx.y + 250 + "px" });
    el("div", "lab", cap, "McLAREN MP4/4 · MESMO CARRO");
    const t0 = T(fx.at) + 0.35, t1 = T(fx.at + 4);
    ev(t0, "impact_soft"); ev(t1, "swish");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.3;
      eq.style.opacity = clamp(q); eq.style.transform = `translate(-50%,-50%) scale(${lerp(2.2, 1, back(q)).toFixed(3)})`;
      const r = (t - t1) / 0.3;
      cap.style.opacity = clamp(r); cap.style.transform = `translate(-50%,-50%) translateY(${((1 - eo(r)) * 40).toFixed(1)}px)`;
    });
  }

  // ------------------------------------------------------------- janela "Erro na curva Portier"
  function buildWindow(s, fx) {
    const w = el("div", "win", s.layer, `
      <div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i><b>Mônaco_1988.exe</b></div>
      <div class="body">
        <svg class="ico" viewBox="0 0 100 100"><path d="M50 6 L96 90 H4 Z" fill="#f5b400" stroke="#141412" stroke-width="5" stroke-linejoin="round"/><rect x="45" y="34" width="10" height="32" rx="4" fill="#141412"/><circle cx="50" cy="77" r="6" fill="#141412"/></svg>
        <div><h3>Erro na curva Portier</h3><p>Volta 67 de 78. Vantagem de mais de 50 s sobre Prost.<br>O que deseja fazer?</p></div>
      </div>
      <div class="btns"><div class="btn">Continuar</div><div class="btn red">Bater</div></div>`);
    Object.assign(w.style, { left: fx.x - 390 + "px", top: fx.y - 230 + "px" });
    const btnRed = w.querySelector(".btn.red"), btnOk = w.querySelector(".btn");
    const cur = el("div", "cursor", s.layer, `<svg viewBox="0 0 24 24" width="70" height="70"><path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.6 L11 13.8 L18 13.8 Z" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
    const t0 = T(fx.at) - 0.05, tc = T(fx.click) + 0.1;
    ev(t0, "pop"); ev(tc, "click"); ev(tc + 0.06, "crash");
    // posições do cursor (relativas ao palco)
    const pOk = [fx.x + 70, fx.y + 140], pRed = [fx.x + 290, fx.y + 140], pStart = [980, 1840];
    s.updaters.push((t) => {
      const q = (t - t0) / 0.35;
      const out = clamp((t - tc - 0.45) / 0.25);
      if (q <= 0 || out >= 1) { w.style.display = "none"; cur.style.display = "none"; return; }
      w.style.display = "block"; cur.style.display = "block";
      const shake = t > tc ? Math.sin(t * 90) * 18 * (1 - clamp((t - tc) / 0.45)) : 0;
      w.style.transform = `translateX(${shake.toFixed(1)}px) scale(${(lerp(0.6, 1, back(q)) * (1 - out * 0.4)).toFixed(3)})`;
      w.style.opacity = (1 - out).toFixed(3);
      w.style.filter = t > tc ? `hue-rotate(${(Math.sin(t * 60) * 30).toFixed(0)}deg)` : "none";
      // trajeto: entra, hesita no "Continuar", desvia para "Bater"
      const a = (t - t0 - 0.15) / (tc - t0 - 0.35);
      let p;
      if (a < 0.6) { const b = eio(a / 0.6); p = [lerp(pStart[0], pOk[0], b), lerp(pStart[1], pOk[1], b)]; }
      else { const b = eio((a - 0.6) / 0.4); p = [lerp(pOk[0], pRed[0], b), lerp(pOk[1], pRed[1], b) - Math.sin(b * Math.PI) * 30]; }
      const press = t > tc - 0.06 && t < tc + 0.1;
      cur.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) scale(${press ? 0.85 : 1})`;
      cur.style.opacity = (1 - out).toFixed(3);
      btnRed.style.transform = press ? "scale(.92)" : "none";
      btnOk.style.boxShadow = a > 0.45 && a < 0.62 ? "0 0 0 4px #4a90ff inset" : "";
    });
  }

  function buildStamp(s, fx) {
    const st = el("div", "stamp", s.layer, fx.text);
    Object.assign(st.style, { left: fx.x + "px", top: fx.y + "px" });
    const t0 = T(fx.at);
    ev(t0, "hit"); ev(t0, "slam");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.18;
      st.style.opacity = q <= 0 ? 0 : 1;
      st.style.transform = `translate(-50%,-50%) rotate(-9deg) scale(${lerp(3, 1, eo(q)).toFixed(3)})`;
    });
  }

  // ------------------------------------------------------------- citação digitada
  function buildQuote(s) {
    const d = s.d;
    const box = el("div", "quote", s.layer);
    const qt = el("div", "qt", box);
    let wi = d.w;
    const chars = [];
    d.quoteLines.forEach((ln) => {
      const p = el("p", "", qt);
      ln.split(" ").forEach((tok, j) => {
        const em = tok.startsWith("*");
        const word = tok.replace(/\*/g, "");
        const span = el("span", em ? "em" : "", p);
        const s0 = T(wi), s1 = Math.max(TE(wi), s0 + 0.12);
        [...word].forEach((ch, ci) => {
          const c = el("span", "ch", span, ch);
          chars.push({ e: c, t: s0 + (s1 - s0) * (ci / word.length) * 0.9 });
        });
        if (em) ev(s0, "impact_soft");
        p.appendChild(document.createTextNode(" "));
        wi++;
      });
    });
    const nextW = s.next ? s.next.w : words.length;
    if (wi !== nextW) errors.push(`citação ${s.k}: ${wi - d.w} palavras, roteiro tem ${nextW - d.w}`);
    const caret = el("span", "caret");
    const au = el("div", "au", box, d.author);
    let lt = -1;
    chars.forEach((c) => { if (c.t - lt > 0.055) { ev(c.t, "type"); lt = c.t; } });
    const tEnd = TE(nextW - 1);
    ev(tEnd + 0.05, "swish");
    s.quote = { box, chars, caret, au, tEnd };
    s.updaters.push((t) => {
      const q = (t - s.start) / 0.45;
      const fit = s.quote.fit || 1;
      box.style.transform = `translate(-50%,-50%) rotate(${lerp(-6, -1.5, eo(q)).toFixed(2)}deg) scale(${(fit * lerp(0.8, 1, back(q)) * (1 + 0.006 * (t - s.start))).toFixed(4)})`;
      box.style.opacity = clamp(q * 2);
      let lastOn = null;
      chars.forEach((c) => { const on = t >= c.t; if (on !== c.on) { c.e.classList.toggle("on", on); c.on = on; } if (on) lastOn = c; });
      if (lastOn && t < tEnd + 0.3 && Math.floor(t * 4) % 2 === 0) lastOn.e.after(caret); else caret.remove();
      const r = (t - tEnd) / 0.35;
      au.style.opacity = clamp(r);
      au.style.transform = `translateX(${((1 - eo(r)) * -40).toFixed(1)}px)`;
    });
  }

  // ------------------------------------------------------------- túnel e marca d'água
  function buildTunnel(s) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "tunnel"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    s.layer.prepend(svg);
    const rects = [];
    for (let i = 0; i < 14; i++) {
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("fill", "none"); r.setAttribute("stroke", "#141412");
      svg.appendChild(r); rects.push(r);
    }
    s.updaters.push((t) => {
      rects.forEach((r, i) => {
        const z = ((i / rects.length) + (t - s.start) * 0.32) % 1;
        const sc = 0.04 + Math.pow(z, 2.4) * 2.6;
        const w = W * sc, h = H * 0.8 * sc;
        r.setAttribute("x", (W / 2 - w / 2).toFixed(1)); r.setAttribute("y", (H / 2 - h / 2).toFixed(1));
        r.setAttribute("width", w.toFixed(1)); r.setAttribute("height", h.toFixed(1));
        r.setAttribute("rx", (60 * sc).toFixed(1));
        r.setAttribute("stroke-width", (2 + 10 * z).toFixed(1));
        r.setAttribute("opacity", (Math.min(z * 1.6, (1 - z) * 4, 1) * 0.35).toFixed(3));
      });
    });
  }
  function buildBigMark(s) {
    const m = el("div", "bigmark", s.layer, s.d.bigMark);
    s.updaters.push((t) => {
      const q = (t - s.start) / 0.6;
      m.style.transform = `translate(-50%,-52%) rotate(${(8 - (t - s.start) * 2.5).toFixed(2)}deg) scale(${lerp(1.4, 1, eo(q)).toFixed(3)})`;
      m.style.opacity = clamp(q);
    });
  }

  // ------------------------------------------------------------- final: barra de busca
  function buildEnd(s) {
    const bg = el("div", "endbg", s.layer);
    const bar = el("div", "search", s.layer, `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" fill="none" stroke="#111" stroke-width="2.6"/><path d="M15.5 15.5 L22 22" stroke="#111" stroke-width="2.8" stroke-linecap="round"/></svg><div class="q"></div>`);
    const q = bar.querySelector(".q");
    const txt = "@seucanal";
    const t0 = s.start + 0.55;
    [...txt].forEach((_, i) => ev(t0 + i * 0.09, "type"));
    const tc = t0 + txt.length * 0.09 + 0.35;
    ev(tc, "click");
    s.updaters.push((t) => {
      bg.style.opacity = clamp((t - s.start) / 0.3);
      const r = (t - s.start - 0.2) / 0.4;
      bar.style.opacity = clamp(r);
      bar.style.transform = `translateY(${((1 - back(r)) * 80).toFixed(1)}px) scale(${(t > tc && t < tc + 0.12 ? 0.97 : 1)})`;
      const n = clamp(Math.floor((t - t0) / 0.09) + 1, 0, txt.length);
      q.innerHTML = txt.slice(0, t < t0 ? 0 : n) + (Math.floor(t * 3) % 2 === 0 ? '<span class="caret2"></span>' : "");
    });
  }

  // ------------------------------------------------------------- montagem
  const BUILD = { reticle: buildReticle, chip: buildChip, card: buildCard, counter: buildCounter, year: buildYear, ring: buildRing, versus: buildVersus, window: buildWindow, stamp: buildStamp };
  scenes.forEach((s) => {
    if (s.d.end) return buildEnd(s);
    if (s.d.video) { s.layer.classList.add("vid"); buildFull(s); }
    if (s.d.tunnel) buildTunnel(s);
    if (s.d.bigMark) buildBigMark(s);
    if (s.d.speaker) buildSpeaker(s); else buildText(s);
    (s.d.fx || []).forEach((fx) => BUILD[fx.type](s, fx));
  });
  events.sort((a, b) => a.t - b.t);

  // câmera: zoom lento contínuo + deriva; whip pan na troca de cena
  function camera(s, t) {
    const p = (t - s.start) / Math.max(0.5, s.end - s.start);
    let x = Math.sin(s.k * 1.7 + t * 0.35) * 14, y = Math.cos(s.k * 2.3 + t * 0.3) * 10;
    let sc = 1 + 0.07 * p, blur = 0, rot = Math.sin(s.k + t * 0.25) * 0.6;
    const dir = s.k % 2 ? 1 : -1;
    if (t > s.end - WHIP) { const q = eio((t - (s.end - WHIP)) / (2 * WHIP)); x += -dir * 1400 * q; blur = 40 * q; }
    if (t < s.start + WHIP && s.k > 0) { const q = eio(((s.start + WHIP) - t) / (2 * WHIP)); x += dir * 1400 * q; blur = 40 * q; }
    return { x, y, sc, blur, rot };
  }

  let ready = false;
  window.renderAt = async (t) => {
    if (!ready) { await Promise.all(['100px Anton', '500 100px InterV', '900 100px InterV'].map((f) => document.fonts.load(f))); await document.fonts.ready; scenes.forEach((s) => s.text && layoutText(s)); ready = true; }
    pending.length = 0;
    let bgx = 0;
    scenes.forEach((s) => {
      const vis = t >= s.start - WHIP && t < s.end + WHIP && (s.k === 0 || t >= s.start - WHIP);
      if (!vis) { if (s.shown) { s.layer.style.display = "none"; s.shown = false; } return; }
      if (!s.shown) { s.layer.style.display = "block"; s.shown = true; }
      const c = camera(s, t);
      if (t >= s.start && t < s.end) bgx = c.x * 0.35;
      s.layer.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) scale(${c.sc.toFixed(4)}) rotate(${c.rot.toFixed(3)}deg)`;
      s.layer.style.filter = c.blur > 0.3 ? `blur(${c.blur.toFixed(1)}px)` : "none";
      if (s.text) renderText(s, t);
      s.updaters.forEach((u) => u(t));
    });
    // ajusta a citação para caber na tela (só depois do primeiro layout)
    scenes.forEach((s) => { if (s.quote && !s.quote.fit && s.shown) { const h = s.quote.box.offsetHeight; s.quote.fit = Math.min(1, 1350 / h); } });
    const gz = 1 + 0.04 * Math.sin(t * 0.13);
    grid.style.transform = `translate(${(bgx - t * 9).toFixed(1)}px, ${(-t * 14 % 180).toFixed(1)}px) scale(${gz.toFixed(4)})`;
    await Promise.all(pending);
  };
  window.getEvents = () => events;
  window.getNeeds = () => [...NEED];
  window.DURATION = DUR;
  window.ENGINE_ERRORS = errors;
  if (errors.length) console.error(errors.join("\n"));
  if (!/render/.test(location.search)) {          // pré-visualização no navegador: ?t=segundos
    const m = location.search.match(/t=([\d.]+)/);
    let t = m ? parseFloat(m[1]) : 0;
    const t0 = performance.now() - t * 1000;
    const loop = async () => { await renderAt((performance.now() - t0) / 1000 % DUR); requestAnimationFrame(loop); };
    if (!/still/.test(location.search)) loop(); else renderAt(t);
  }
})();
