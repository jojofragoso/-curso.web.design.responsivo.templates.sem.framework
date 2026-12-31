// Motor 16:9 (1920x1080): renderAt(t) desenha o quadro do instante t; getEvents() lista os efeitos sonoros.
// Cenas em scenes.js por índice de palavra (timing.js). Tipos: full (filmagem/foto em tela cheia), mat (colagem na
// base de corte verde com câmera contínua), split (em cima/embaixo) e end. Elementos por cima: stack (texto
// empilhado palavra por palavra), big (palavra/número gigante), name, bracket (moldura de câmera), black.
(() => {
  const W = 1920, H = 1080;
  const PZ = TIMING.pauses || [], BEAT = TIMING.beat || { b0: 0, dt: 0.5 };
  const words = TIMING.words.map((x) => Object.assign({}, x, { w: x.w.replace(/!/g, "") })), DUR = TIMING.duration;
  const T = (i) => words[Math.min(i, words.length - 1)].s;
  const TE = (i) => words[Math.min(i, words.length - 1)].e;
  const stage = document.getElementById("stage");
  const FILES = window.FILES || {}, PHOTOS = window.PHOTOS || {};
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const eo = (p) => 1 - Math.pow(1 - clamp(p), 3);
  const ei = (p) => Math.pow(clamp(p), 3);
  const eio = (p) => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const back = (p) => { p = clamp(p); const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  const at = (o, d) => (o.atT != null ? o.atT : o.at != null ? T(o.at) - 0.06 : d);
  const until = (o, d) => (o.untilT != null ? o.untilT : o.until != null ? T(o.until) - 0.08 : d);
  const events = [], errors = [];
  const ev = (t, k, v) => events.push({ t: +Math.max(0, t).toFixed(3), k, v });
  const clean = (i) => words[i].w.replace(/[“”"—–]/g, "").replace(/[.,;:!?]+$/, "").replace(/\.\.\.$/, "");

  // ------------------------------------------------------------------ quadros e fotos
  const NEED = new Set(), DRY = /dry/.test(location.search), pending = [];
  function frameSrc(fid, srcT) {
    if (!FILES[fid]) { errors.push("arquivo desconhecido: " + fid); return ""; }
    const n = Math.max(0, Math.round(srcT * 30)); NEED.add(fid + "|" + n);
    return `assets/frames/${fid}/${String(n).padStart(6, "0")}.jpg`;
  }
  function setImg(img, src) { if (!DRY && src && img.dataset.src !== src) { img.dataset.src = src; img.src = src; pending.push(img.decode().catch(() => {})); } }
  const photoSrc = (n) => { if (!PHOTOS[n]) errors.push("foto desconhecida: " + n); return `assets/fotos/hd/${n}.jpg`; };

  // uma "fonte" pode ser vídeo {f, src, speed, freeze} ou foto {photo}; t0 = quando começa
  function mediaAt(m, t0, t) {
    if (m.photo) return photoSrc(m.photo);
    const fz = m.freeze != null ? T(m.freeze) - 0.03 : null, tt = fz != null && t > fz ? fz : t;
    return frameSrc(m.f, m.src + Math.max(0, tt - t0) * (m.speed ?? 1));
  }
  function evita(m) {          // pula as vinhetas/transições da transmissão (build/banidos.js)
    const B = (window.BANIDOS || {})[m.f]; if (!B || m.photo || m.src == null || m.sync || m.f === "gv" || m.f === "sx" || m.f === "ic") return;
    const need = (m.t1 - m.t0) * (m.speed ?? 1) + 0.05;
    for (let k = 0; k < 40; k++) { const hit = B.find(([a, b]) => m.src < b && m.src + need > a); if (!hit) return; m.src = hit[1] + 0.04; }
  }
  function srcEvent(m, t0, t1) {
    if (m.photo || m.mute) return;
    const fz = m.freeze != null ? T(m.freeze) : t1;
    ev(t0, "src", { dur: Math.max(0, Math.min(t1, fz) - t0), src: m.src, speed: m.speed ?? 1, file: FILES[m.f] && FILES[m.f].path, car: !!m.car, vol: m.vol ?? 1 });
  }
  const filt = (m) => [m.gray ? "grayscale(1) contrast(1.15)" : "", m.dark ? `brightness(${1 - m.dark})` : ""].filter(Boolean).join(" ") || "none";

  // ------------------------------------------------------------------ cenas
  const scenes = SCENES.map((d, k) => ({ d, k, start: k === 0 ? 0 : d.end ? TE(d.w - 1) + 0.3 : d.p != null ? PZ[d.p].t + (d.pdt || 0) : (d.atT ?? T(d.w) - 0.1), layer: el("div", "scene", stage), up: [] }));
  scenes.forEach((s, k) => {
    s.next = scenes[k + 1]; s.end = s.next ? s.next.start : DUR; s.layer.style.zIndex = 2 + k;
    s.tr = s.d.tr || (k === 0 ? "cut" : "depth");
    if (k > 0 && s.tr !== "dive") ev(s.start - 0.06, s.tr === "zoom" || s.tr === "depth" ? "whoosh" : s.tr === "fade" || s.tr === "black" ? "whoosh" : "whip");
    if (s.d.muffle) ev(s.start, "muffle", (s.d.muffleT != null ? T(s.d.muffleT) : s.end) - s.start);
  });

  // tela cheia com cortes internos (cada corte dá um "soco" de zoom)
  function buildFull(s) {
    const d = s.d, box = el("div", "full", s.layer), img = el("img", "", box); img.decoding = "sync";
    el("div", "shade", box); const flash = el("div", "flash", box);
    const segs = [Object.assign({}, d.full)].concat((d.cuts || []).map((c) => Object.assign({}, c)));
    if (d.beats) {            // compilado: um corte por batida da música, a partir da primeira batida da cena
      let tb = BEAT.b0 + Math.ceil((s.start + 0.15 - BEAT.b0) / BEAT.dt) * BEAT.dt; const step = BEAT.dt * (d.beats.every || 1);
      d.beats.list.forEach((c) => { segs.push(Object.assign({ atT: tb }, c)); tb += step * (c.n || 1); });
    }
    segs.forEach((g, i) => { g.t0 = i === 0 ? s.start : g.dt != null ? s.start + g.dt : at(g); if (i > 0) ev(g.t0, g.flash ? "flash" : d.beats ? "beatcut" : "cut"); });
    segs.forEach((g, i) => { g.t1 = i + 1 < segs.length ? segs[i + 1].t0 : s.end; evita(g); srcEvent(g, g.t0, g.t1); });
    s.up.push((t) => {
      let g = segs[0]; segs.forEach((x) => { if (t >= x.t0) g = x; });
      const p = eio((t - g.t0) / Math.max(0.6, g.t1 - g.t0 + 0.3));
      const z = 1.02 + 0.03 * p;                 // aproximação lenta e suave; nunca afasta nem pula
      const fx = g.fx1 != null ? lerp(g.fx ?? 0.5, g.fx1, p) : (g.fx ?? 0.5), fy = g.fy1 != null ? lerp(g.fy ?? 0.4, g.fy1, p) : (g.fy ?? 0.4);
      setImg(img, mediaAt(g, g.t0, t));
      img.style.objectPosition = `${(fx * 100).toFixed(2)}% ${(fy * 100).toFixed(2)}%`;
      img.style.transformOrigin = `50% ${(fy * 100).toFixed(1)}%`;
      const dx = 5 * Math.sin(t * 0.5 + s.k), dy = 3 * Math.sin(t * 0.37 + s.k * 1.7);
      img.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(z * 1.02).toFixed(4)})`;
      if (g.raw) img.style.transform = "scale(0.9709)";       // vídeo do usuário (CapCut): exatamente como veio
      const ib = d.intro ? (1 - eio(clamp((t - s.start) / d.intro))) * 22 : 0;
      { const f0 = filt(g.gray == null ? Object.assign({}, g, { gray: d.gray }) : g); const f1 = f0 === "none" ? "" : f0;
        img.style.filter = (f1 + (ib > 0.3 ? ` blur(${ib.toFixed(1)}px)` : "")).trim() || "none"; }
      flash.style.opacity = (g === segs[0] ? 0 : (g.flash ? 0.85 : 0.1) * (1 - clamp((t - g.t0) / (g.flash ? 0.22 : 0.12)))).toFixed(3);
    });
    const i0 = (g) => g === segs[0] && !d.kick;
  }

  // colagem: base verde, câmera contínua; impressos, adesivos, bandeiras, textos; "dive" mergulha num impresso
  const FLAGS = {
    br: `<svg viewBox="0 0 140 98"><rect width="140" height="98" fill="#009b3a"/><path d="M70 9 131 49 70 89 9 49z" fill="#fedf00"/><circle cx="70" cy="49" r="22" fill="#002776"/><path d="M49 45q21-6 42 6" stroke="#fff" stroke-width="3.5" fill="none"/></svg>`,
    de: `<svg viewBox="0 0 140 84"><rect width="140" height="28" fill="#000"/><rect y="28" width="140" height="28" fill="#dd0000"/><rect y="56" width="140" height="28" fill="#ffce00"/></svg>`,
    fr: `<svg viewBox="0 0 140 94"><rect width="47" height="94" fill="#0055a4"/><rect x="47" width="46" height="94" fill="#fff"/><rect x="93" width="47" height="94" fill="#ef4135"/></svg>`,
    it: `<svg viewBox="0 0 140 94"><rect width="47" height="94" fill="#009246"/><rect x="47" width="46" height="94" fill="#fff"/><rect x="93" width="47" height="94" fill="#ce2b37"/></svg>`,
    es: `<svg viewBox="0 0 140 94"><rect width="140" height="94" fill="#aa151b"/><rect y="23.5" width="140" height="47" fill="#f1bf00"/></svg>`,
    gb: `<svg viewBox="0 0 60 36"><clipPath id="c"><rect width="60" height="36"/></clipPath><g clip-path="url(#c)"><rect width="60" height="36" fill="#012169"/><path d="M0 0 60 36M60 0 0 36" stroke="#fff" stroke-width="7"/><path d="M0 0 60 36M60 0 0 36" stroke="#C8102E" stroke-width="3"/><path d="M30 0v36M0 18h60" stroke="#fff" stroke-width="11"/><path d="M30 0v36M0 18h60" stroke="#C8102E" stroke-width="6"/></g></svg>`,
  };
  function enter(e, from, q, rot) {
    const dx = { left: -1300, right: 1300 }[from] || 0, dy = { top: -1500, bottom: 1600, drop: 0 }[from] ?? 0;
    const sc = from === "drop" ? lerp(1.5, 1, q) : 1;
    e.style.opacity = from === "drop" ? clamp(q * 4).toFixed(3) : (q > 0 ? 1 : 0);
    return `translate(${((1 - q) * dx).toFixed(1)}px, ${((1 - q) * dy).toFixed(1)}px) rotate(${(rot * (from === "drop" ? 1 : q)).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
  }
  function buildStack(parent, st, s, onMat) {
    const box = el("div", "stack" + (st.light ? " light" : ""), parent); box.style.zIndex = 30;
    Object.assign(box.style, { left: (st.x ?? 90) + "px", top: (st.y ?? 400) + "px", textAlign: st.align || "left" });
    if (st.align === "center") Object.assign(box.style, { left: "0", width: "1920px" });
    if (st.align === "right") Object.assign(box.style, { left: "auto", right: (st.right ?? 90) + "px" });
    const ws = [];
    st.lines.forEach((L) => {
      const ln = el("span", "ln", box); ln.style.font = `${L.weight || (L.size >= 90 ? 800 : 600)} ${L.size}px/0.95 Poppins`;
      ln.style.letterSpacing = L.size >= 120 ? "-.045em" : "-.02em";
      if (L.mt) ln.style.marginTop = L.mt + "px"; if (L.up) ln.style.textTransform = "uppercase";
      const ids = L.text ? [null] : Array.from({ length: L.w1 - L.w0 + 1 }, (_, j) => L.w0 + j);
      ids.forEach((i) => {
        const w = el("span", "wd" + (L.red ? " red" : ""), ln, i == null ? L.text : clean(i));
        const t0 = i == null ? at(L, s.start) : T(i) - 0.04;
        ws.push({ e: w, t0 }); ev(t0, L.size >= 120 ? "pop" : "sub");
      });
    });
    const t1 = until(st, s.end + 0.05);
    s.up.push((t) => {
      const out = clamp((t - t1) / 0.2);
      box.style.display = t > t1 + 0.25 ? "none" : "block"; box.style.opacity = (1 - out).toFixed(3);
      box.style.filter = out > 0 ? `blur(${(out * 16).toFixed(1)}px)` : "none";
      ws.forEach(({ e, t0 }) => { const q = clamp((t - t0) / 0.2);
        e.style.opacity = q > 0 ? Math.min(1, q * 3).toFixed(3) : "0";
        e.style.transform = q < 1 ? `scale(${lerp(1.45, 1, back(q)).toFixed(4)})` : "none";
        e.style.filter = q < 1 ? `blur(${((1 - eo(q)) * 10).toFixed(1)}px)` : "none"; });
    });
  }
  function buildBig(parent, b, s) {
    const e = el("div", "big " + (b.cls || ""), parent, b.text || "");
    Object.assign(e.style, { left: (b.x ?? 80) + "px", top: (b.y ?? 300) + "px", fontSize: (b.size || 300) + "px" });
    if (b.center) Object.assign(e.style, { left: "0", width: "1920px", textAlign: "center" });
    const t0 = at(b, s.start), t1 = until(b, s.end + 0.05), cd = b.dur || 1.0;
    ev(t0, "impact_soft");
    if (b.to != null) { const n = Math.min(14, Math.abs(b.to - b.from)); for (let i = 1; i <= n; i++) ev(t0 + cd * Math.pow(i / n, 0.7), "tick"); }
    s.up.push((t) => {
      if (t < t0 - 0.01 || t > t1 + 0.3) { e.style.display = "none"; return; }
      e.style.display = "block"; const q = clamp((t - t0) / 0.32), out = clamp((t - t1) / 0.22);
      e.style.opacity = (clamp(q * 3) * (1 - out)).toFixed(3);
      e.style.transform = `scale(${(lerp(1.35, 1, back(q)) * (1 + 0.012 * (t - t0))).toFixed(4)})`;
      e.style.filter = q < 1 ? `blur(${((1 - eo(q)) * 14).toFixed(1)}px)` : "none";
      if (b.to != null) e.innerHTML = Math.round(lerp(b.from, b.to, eo((t - t0) / cd))) + (b.suffix || "");
    });
  }
  // painel minimalista de motion graphic, sem caixa: linhas finas que se desenham, texto que sobe de trás de uma
  // máscara, barra branca que varre e inverte a cor da linha em destaque, números que contam. Sai ao contrário.
  function buildPanel(parent, P, s) {
    const fmt = (v, d) => v.toFixed(d).replace(".", ",");
    const e = el("div", "mg " + (P.kind || "rows"), parent);
    if (P.y != null) e.style.top = P.y + "px";
    el("div", "mgshade", e);
    const t0 = at(P, s.start), t1 = until(P, s.end + 0.05);
    const A = [];   // animações: {t, f(k, t)}
    const mask = (par, cls, html, t) => { const m = el("div", "mk " + cls, par), x = el("div", "mi", m, html);
      A.push({ t, d: 0.45, f: (k, o) => { x.style.transform = `translateY(${((1 - k) * 105 - o * 105).toFixed(1)}%)`; } }); return x; };
    const line = (par, cls, t, vert) => { const l = el("div", "ml " + cls, par);
      A.push({ t, d: 0.55, f: (k, o) => { l.style.transform = vert ? `scaleY(${(k * (1 - o)).toFixed(3)})` : `scaleX(${(k * (1 - o)).toFixed(3)})`;
        l.style.transformOrigin = o > 0 ? (vert ? "50% 100%" : "100% 50%") : (vert ? "50% 0%" : "0% 50%"); } }); ev(t, "mg_line"); return l; };
    const wipe = (par, html, t) => { const b = el("div", "mw", par), inner = el("div", "mwi", b, html);
      A.push({ t, d: 0.5, f: (k, o) => { const w = k * (1 - o); b.style.clipPath = `inset(0 ${((1 - w) * 100).toFixed(2)}% 0 0)`; } }); ev(t, "mg_wipe"); return inner; };
    let tt = t0;
    if (P.title) { mask(e, "mtitle", P.title, tt); ev(tt, "mg_pop"); line(e, "mlt", tt + 0.15); tt += 0.45; }
    if (P.kind === "vs") {
      const row = el("div", "mvs", e);
      P.cols.forEach((c, j) => {
        if (j) line(row, "mlv", tt - 0.1, true);
        const col = el("div", "mcol", row), html = `<em>${c.name}</em><b>${c.big}</b><i>${c.sub}</i>`;
        mask(col, "mcl", c.name, tt); mask(col, "mcb", c.big, tt + 0.08); mask(col, "mcs", c.sub, tt + 0.16); ev(tt, "mg_pop");
        if (c.hl) { const w = wipe(col, html, tt + 0.6); }
        tt += 0.4;
      });
    } else if (P.kind === "badge") {
      mask(e, "mbs", P.sub || "", tt); mask(e, "mbb", P.big, tt + 0.08); ev(tt, "mg_pop"); line(e, "mlb", tt + 0.25);
    } else {
      P.rows.forEach((r, j) => {
        const row = el("div", "mrow", e), mk = (v) => `<span class="pp">${r.pos}</span><span class="pn">${r.name}</span><span class="pv">${v}</span>`;
        const tr = tt + j * 0.3, d = r.dec ?? 1;
        const txt = mask(row, "mrt", mk(fmt(r.from ?? r.val, d)), tr); ev(tr, "mg_pop");
        if (j) line(row, "mlr", tr - 0.12);
        const vs = [txt.querySelector(".pv")]; let wi = null;
        if (r.hl) { wi = wipe(row, mk(""), tr + 1.5); vs.push(wi.querySelector(".pv")); }
        if (r.from != null) { ev(tr + 0.25, "mg_digits"); A.push({ t: tr + 0.25, d: 1.3, f: (k) => { const v = fmt(lerp(r.from, r.val, k), d); vs.forEach((x) => (x.textContent = v)); } }); }
        else vs.forEach((x) => (x.textContent = fmt(r.val, d)));
      });
    }
    s.up.push((t) => {
      if (t < t0 - 0.01 || t > t1 + 0.7) { e.style.display = "none"; return; }
      e.style.display = "block";
      const o = clamp((t - t1) / 0.4);
      e.style.transform = `translate(calc(-50% + ${(-14 + 28 * clamp((t - t0) / Math.max(1, t1 - t0))).toFixed(1)}px), -50%)`;
      A.forEach((a) => a.f(eio(clamp((t - a.t) / a.d)), eio(o)));
    });
    if (t1 < s.end) ev(t1, "mg_line");
  }
  function buildBracket(parent, b, s) {
    const e = el("div", "bracket " + (b.cls || ""), parent, "<i></i><i></i><i></i><i></i>" + (b.label ? `<b>${b.label}</b>` : ""));
    const keys = (b.keys || [b]).map((k) => Object.assign({ tt: at(k, at(b, s.start)) }, k));
    const t0 = at(b, s.start), t1 = until(b, s.end + 0.05); ev(t0, "lock");
    s.up.push((t) => {
      if (t < t0 || t > t1 + 0.2) { e.style.display = "none"; return; }
      e.style.display = "block";
      let a = keys[0], c = keys[0]; keys.forEach((k, i) => { if (t >= k.tt) { a = k; c = keys[i + 1] || k; } });
      const p = c === a ? 0 : clamp((t - a.tt) / Math.max(0.2, c.tt - a.tt));
      const x = lerp(a.x, c.x, p), y = lerp(a.y, c.y, p), w = lerp(a.w ?? b.w, c.w ?? b.w, p), h = lerp(a.h ?? b.h, c.h ?? b.h, p);
      const q = eo((t - t0) / 0.28), sc = lerp(1.4, 1, q), out = clamp((t - t1) / 0.2);
      Object.assign(e.style, { left: (x - w / 2).toFixed(1) + "px", top: (y - h / 2).toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px",
        opacity: (clamp((t - t0) / 0.12) * (1 - out)).toFixed(3), transform: `scale(${sc.toFixed(4)})` });
    });
  }
  function buildName(parent, fx, s) {
    const e = el("div", "name", parent, `<b>${fx.text}</b>${fx.sub ? `<i>${fx.sub}</i>` : ""}`);
    if (fx.y != null) e.style.top = fx.y + "px";
    const t0 = at(fx, s.start), t1 = until(fx, s.end + 0.05); ev(t0, "swish");
    s.up.push((t) => {
      if (t < t0 || t > t1 + 0.3) { e.style.display = "none"; return; }
      e.style.display = "block"; const q = eo((t - t0) / 0.4), out = clamp((t - t1) / 0.25);
      e.style.opacity = (clamp((t - t0) / 0.25) * (1 - out)).toFixed(3); e.style.transform = `translateX(${((1 - q) * -40).toFixed(1)}px)`;
    });
  }

  function buildMat(s) {
    const M = s.d.mat, cam = el("div", "cam", s.layer); el("div", "mat" + (M.dark ? " dark" : " paper"), cam); if (!M.dark) s.layer.classList.add("onpaper"); el("div", "vig", s.layer);
    const items = (M.items || []).map((it, idx) => {
      const t0 = at(it, s.start + 0.05 + idx * 0.12);
      if (it.t === "print") {
        const e = el("div", "print" + (it.bare ? " bare" : ""), cam), ph = el("div", "ph", e), img = el("img", "", ph); img.decoding = "sync";
        Object.assign(e.style, { left: (it.x - it.w / 2) + "px", top: (it.y - it.h / 2) + "px", width: it.w + "px", height: it.h + "px", zIndex: it.z ?? 5 + idx });
        img.style.objectPosition = `${((it.fx ?? 0.5) * 100).toFixed(1)}% ${((it.fy ?? 0.45) * 100).toFixed(1)}%`;
        img.style.filter = filt(it);
        ev(t0, "swish"); srcEvent(it, t0, s.end);
        return { it, e, img, t0 };
      }
      if (it.t === "sticker") {
        const e = el("img", "sticker", cam); e.decoding = "sync"; setImg(e, `assets/fotos/sticker/${it.name}.png`);
        Object.assign(e.style, { left: (it.x - (it.h * (it.ar || 1)) / 2) + "px", top: (it.y - it.h / 2) + "px", height: it.h + "px", zIndex: it.z ?? 9 });
        ev(t0, "shine"); return { it, e, t0 };
      }
      if (it.t === "circle") {
        const e = el("div", "pcirc" + (it.ring ? " ring" : ""), cam); const r = it.r || 380;
        Object.assign(e.style, { left: (it.x - r) + "px", top: (it.y - r) + "px", width: 2 * r + "px", height: 2 * r + "px", zIndex: it.z ?? 3 });
        ev(t0, "pop"); return { it, e, t0 };
      }
      if (it.t === "cut") {
        const e = el("img", "pcut", cam); e.decoding = "sync"; setImg(e, `assets/fotos/focus/${it.name}.png`);
        Object.assign(e.style, { left: (it.x - (it.h * it.ar) / 2) + "px", top: (it.y - it.h / 2) + "px", height: it.h + "px", zIndex: it.z ?? 9 });
        ev(t0, "shine"); return { it, e, t0 };
      }
      if (it.t === "flag") {
        const e = el("div", "flag", cam, FLAGS[it.c]); const w = it.w || 200;
        Object.assign(e.style, { left: (it.x - w / 2) + "px", top: (it.y - w * 0.35) + "px", width: w + "px", zIndex: it.z ?? 8 });
        e.firstChild.style.width = "100%"; e.firstChild.style.display = "block"; e.firstChild.style.outline = "8px solid #fff";
        ev(t0, "pop"); return { it, e, t0 };
      }
      if (it.t === "stack") { buildStack(cam, it, s, true); return null; }
      if (it.t === "big") { buildBig(cam, it, s); return null; }
      if (it.t === "bracket") { buildBracket(cam, it, s); return null; }
      errors.push("item desconhecido: " + it.t); return null;
    }).filter(Boolean);
    // câmera: chaves {at, x, y, z} (centro da visão em coordenadas da colagem 1080x1440)
    const keys = (M.cam || [{ x: 540, y: 960, z: 1 }]).map((k, i) => Object.assign({ tt: i === 0 ? s.start : at(k, s.start) }, k));
    let dive = null;
    if (M.dive) {
      const p = items.find((x) => x.it.t === "print" && x.it.id === M.dive.id) || items[M.dive.i ?? 0];
      const z = Math.max(W / p.it.w, H / p.it.h) * 1.02;
      dive = { t0: s.end - (M.dive.dur || 0.55), z, x: p.it.x, y: p.it.y };
    }
    s.up.push((t) => {
      let a = keys[0], c = keys[0]; keys.forEach((k, i) => { if (t >= k.tt) { a = k; c = keys[i + 1] || k; } });
      const nxt = c === a ? null : c;
      const p = nxt ? eio((t - a.tt) / Math.max(0.3, nxt.tt - a.tt)) : 0;
      let cx = lerp(a.x ?? 540, (nxt || a).x ?? 540, p), cy = lerp(a.y ?? 960, (nxt || a).y ?? 960, p), z = lerp(a.z ?? 1, (nxt || a).z ?? 1, p);
      if (!nxt) z *= 1 + 0.012 * (t - a.tt);        // nunca parada
      let blur = 0;
      if (dive && t > dive.t0) { const q = ei((t - dive.t0) / (s.end - dive.t0)); cx = lerp(cx, dive.x, eio(q * 1.4)); cy = lerp(cy, dive.y, eio(q * 1.4)); z = lerp(z, dive.z, q); blur = q * 3; }
      cam.style.transform = `translate(${(W / 2 - cx * z).toFixed(1)}px, ${(H / 2 - cy * z).toFixed(1)}px) scale(${z.toFixed(4)})`;
      cam.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
      const focusT = items.filter((x) => x.it.t !== "flag" && t >= x.t0).map((x) => x.t0);
      const newest = focusT.length ? Math.max(...focusT) : 0;
      items.forEach(({ it, e, img, t0 }) => {
        const older = it.t !== "flag" && t0 < newest - 0.01 && !it.keep ? eio((t - newest) / 0.45) : 0;
        const inb = clamp(1 - (t - t0) / 0.35);
        e.style.filter = (older > 0.01 || inb > 0.01) ? `blur(${(older * 6 + inb * 16).toFixed(1)}px) brightness(${(1 - older * 0.18).toFixed(3)})` : "";
        const q = back((t - t0) / (it.t === "flag" ? 0.4 : 0.5));
        if (t < t0) { e.style.opacity = "0"; return; }
        if (it.t === "circle") { const cq = back((t - t0) / 0.55); e.style.opacity = t >= t0 ? 1 : 0; e.style.transform = `scale(${Math.max(0, cq).toFixed(4)})`; return; }
        if (it.t === "cut") { const cq = eo((t - t0) / 0.6); e.style.opacity = clamp(cq * 2).toFixed(3);
          e.style.transform = `translateY(${((1 - cq) * 160).toFixed(1)}px) scale(${lerp(1.08, 1, cq).toFixed(4)})`; return; }
        e.style.transform = enter(e, it.from || (it.t === "print" ? "drop" : "drop"), it.t === "print" && it.from && it.from !== "drop" ? eo((t - t0) / 0.5) : q, it.rot || 0)
          + (it.t === "sticker" ? ` rotate(${(Math.sin((t - t0) * 1.3) * 1.2).toFixed(2)}deg)` : "");
        if (img) { setImg(img, mediaAt(it, t0, t)); const zz = lerp(it.z0 ?? 1.0, it.z1 ?? 1.08, clamp((t - t0) / 5)); img.style.transform = `scale(${zz.toFixed(4)})`; }
      });
    });
  }

  // em cima / embaixo
  function buildSplit(s) {
    const S = s.d.split, tm = S.merge != null ? T(S.merge) - 0.05 : 1e9;
    const halves = ["top", "bot"].map((k, i) => {
      const o = S[k], h = el("div", "half", s.layer); h.style.top = i * 960 + "px";
      const img = el("img", "", h); img.decoding = "sync";
      img.style.objectPosition = `${((o.fx ?? 0.5) * 100).toFixed(1)}% ${((o.fy ?? 0.4) * 100).toFixed(1)}%`;
      srcEvent(o, s.start, s.end); return { o, h, img, i };
    });
    const div = el("div", "divider", s.layer);
    ev(s.start + 0.02, "cut"); if (S.merge != null) ev(tm, "whoosh");
    s.up.push((t) => {
      const lt = t - s.start, q = eo(lt / 0.4), mq = eio((t - tm) / 0.5);
      halves.forEach(({ o, h, img, i }) => {
        h.style.transform = `translateX(${((i ? 1 : -1) * (1 - q) * 1100).toFixed(1)}px)`;
        setImg(img, mediaAt(o, s.start, t)); img.style.transform = `scale(${(1.04 + 0.04 * lt / 4).toFixed(4)})`;
        img.style.filter = mq > 0 ? `grayscale(${mq.toFixed(3)}) contrast(${(1 + 0.15 * mq).toFixed(3)}) brightness(${(1 - 0.3 * mq).toFixed(3)})` : "none";
      });
      div.style.transform = `scaleX(${clamp(lt / 0.35).toFixed(4)})`;
    });
  }

  // troca de foco: fundo claro, palavra gigante desfocada atrás, dois recortes; um em foco na frente, o outro
  // desfocado atrás; na palavra "swap" eles trocam de lugar e de foco (como foco de lente de cinema)
  function buildFocus(s) {
    const F = s.d.focus, bg = el("div", "fbg", s.layer), cam = el("div", "cam", s.layer);
    const word = el("div", "fword", cam, F.word || ""); if (F.wordSize) word.style.fontSize = F.wordSize + "px"; if (F.wordY != null) word.style.top = F.wordY + "px";
    const P = [F.a, F.b].filter(Boolean).map((o) => { const e = el("img", "fcut", cam); e.decoding = "sync"; setImg(e, `assets/fotos/focus/${o.name}.png`); return { o, e }; });
    const IC = (F.icons || []).map((o) => { const e = el("div", "flag", cam, FLAGS[o.c]); e.style.width = (o.w || 170) + "px";
      e.firstChild.style.width = "100%"; e.firstChild.style.display = "block"; e.firstChild.style.outline = "7px solid #fff"; return { o, e }; });
    const LB = (F.labels || []).map((o) => { const e = el("div", "flabel", cam, o.text); return { o, e }; });
    const ts = F.swap != null ? T(F.swap) - 0.1 : 1e9, t0 = s.start, wt = F.wordAt != null ? T(F.wordAt) - 0.05 : t0;
    if (F.swap != null) ev(ts, "whoosh"); ev(wt, "impact_soft");
    // pose de frente e de trás para cada um: {x (centro), h, blur, dark}
    const FRONT = { h: 1040, blur: 0, br: 1 }, BACK = { h: 860, blur: 13, br: 0.8 };
    s.up.push((t) => {
      const lt = t - t0, q = eio((t - ts) / 0.7);
      cam.style.transform = `scale(${(1.04 + 0.03 * lt / 5).toFixed(4)})`; cam.style.transformOrigin = "50% 60%";
      const sw = F.word2 && t >= ts, wb = sw ? ts : wt, wq = eo((t - wb) / 0.5);
      if (F.word2 && word.dataset.w !== String(sw)) { word.dataset.w = String(sw); word.innerHTML = sw ? F.word2 : F.word; word.className = "fword" + ((sw ? F.red2 : F.red) ? " red" : ""); }
      word.style.opacity = (0.92 * clamp((t - wt) / 0.2)).toFixed(3);
      word.style.transform = `translateX(-50%) scale(${lerp(1.25, 1, wq).toFixed(4)})`;
      word.style.filter = `blur(${lerp(20, F.wordBlur ?? 7, wq).toFixed(1)}px)`;
      P.forEach(({ o, e }, i) => {
        const front0 = i === 0, f = !F.b ? 1 : front0 ? 1 - q : q;           // 1 = na frente
        const A = f, x = lerp(o.xb, o.xf, A), h = lerp(BACK.h, FRONT.h, A) * (o.k || 1);
        const enter = eo((lt - (front0 ? 0 : 0.25)) / 0.6);
        e.style.height = h.toFixed(1) + "px";
        e.style.left = (x - h * o.ar / 2).toFixed(1) + "px"; e.style.top = (H - h + 60 + (o.dy || 0) + (1 - enter) * 260).toFixed(1) + "px";
        e.style.opacity = clamp(enter * 2).toFixed(3);
        e.style.filter = `blur(${lerp(BACK.blur, FRONT.blur, A).toFixed(1)}px) brightness(${lerp(BACK.br, FRONT.br, A).toFixed(3)}) drop-shadow(0 30px 40px rgba(0,0,0,${(0.35 * A).toFixed(2)}))`;
        e.style.zIndex = A > 0.5 ? 6 : 4;
      });
      const fA = (of) => (of === "a" ? 1 - q : q);
      IC.forEach(({ o, e }) => { const A = fA(o.of), en = back((t - (o.at != null ? T(o.at) : t0 + 0.4)) / 0.45);
        e.style.left = (o.x - (o.w || 170) / 2) + "px"; e.style.top = o.y + "px"; e.style.zIndex = A > 0.5 ? 7 : 3;
        e.style.opacity = clamp(en * 3).toFixed(3);
        e.style.transform = `rotate(${o.rot || 0}deg) scale(${(lerp(1.6, 1, en) * lerp(0.82, 1, A)).toFixed(4)})`;
        e.style.filter = `blur(${lerp(10, 0, A).toFixed(1)}px)`; });
      LB.forEach(({ o, e }) => { const A = fA(o.of), en = eo((t - (o.at != null ? T(o.at) : t0 + 0.3)) / 0.35);
        Object.assign(e.style, { left: o.x + "px", top: o.y + "px", zIndex: A > 0.5 ? 8 : 3, opacity: (clamp(en * 2) * lerp(0.55, 1, A)).toFixed(3),
          transform: `scale(${(lerp(1.3, 1, en) * lerp(0.85, 1, A)).toFixed(4)})`, filter: `blur(${(lerp(9, 0, A) + (1 - en) * 12).toFixed(1)}px)` }); });
    });
  }

  // foco que viaja: foto em tela cheia, nítida só no ponto em foco (centro da tela), o resto desfocado; a câmera
  // desliza com desfoque de movimento até o próximo ponto e o foco "puxa" para ele (ex.: rosto -> troféu)
  function buildRack(s) {
    const R = s.d.rack, box = el("div", "full rack", s.layer), b = el("img", "", box), f = el("img", "", box), pi = PHOTOS[R.photo] || { w: 1920, h: 1080 };
    [b, f].forEach((e) => { e.decoding = "sync"; setImg(e, photoSrc(R.photo)); Object.assign(e.style, { objectFit: "fill", transformOrigin: "0 0" }); });
    el("div", "shade", box);
    const keys = R.pts.map((p, i) => Object.assign({ tt: i === 0 ? s.start : at(p, s.start) }, p));
    keys.slice(1).forEach((k) => { ev(k.tt, "whoosh"); ev(k.tt + (k.dur || 0.8), "shine"); });
    s.up.push((t) => {
      let a = keys[0], c = keys[0]; keys.forEach((k, i) => { if (t >= k.tt) { a = k; c = keys[i + 1] || k; } });
      let A = a, mv = 0;
      if (c !== a) { /* ainda parado em a */ }
      const prev = keys[keys.indexOf(a) - 1];
      if (prev && t < a.tt + (a.dur || 0.8)) { mv = clamp((t - a.tt) / (a.dur || 0.8)); A = null; }
      const P0 = prev && A === null ? prev : a, P1 = a, q = A === null ? eio(mv) : 1;
      const cx = lerp(P0.x, P1.x, q), cy = lerp(P0.y, P1.y, q), z = lerp(P0.z || 1.3, P1.z || 1.3, q) * (1 + 0.01 * (t - s.start));
      const base = Math.max(W / pi.w, H / pi.h) * z, pw = pi.w * base, ph = pi.h * base;
      const left = clamp(W / 2 - cx * pw, W - pw, 0), top = clamp(H / 2 - cy * ph, H - ph, 0);
      const fxp = cx * pw + left, fyp = cy * ph + top;             // ponto em foco na tela
      [b, f].forEach((e) => Object.assign(e.style, { width: pw.toFixed(1) + "px", height: ph.toFixed(1) + "px", transform: `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)` }));
      const motion = A === null ? Math.sin(Math.PI * mv) : 0;
      b.style.filter = `blur(${(R.blur ?? 14) + motion * 8}px) brightness(.82)`;
      f.style.filter = motion > 0.02 ? `blur(${(motion * 14).toFixed(1)}px)` : "none";
      const r = (R.r || 380) * (1 - 0.35 * motion);
      const m = `radial-gradient(ellipse ${r.toFixed(0)}px ${(r * 1.05).toFixed(0)}px at ${(cx * pw).toFixed(0)}px ${(cy * ph).toFixed(0)}px, #000 55%, transparent 100%)`;
      f.style.webkitMaskImage = m; f.style.maskImage = m;
    });
  }

  function buildEnd(s) {
    const bg = el("div", "endbg", s.layer);
    const bar = el("div", "search", s.layer, `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" fill="none" stroke="#111" stroke-width="2.6"/><path d="M15.5 15.5 L22 22" stroke="#111" stroke-width="2.8" stroke-linecap="round"/></svg><div class="q"></div>`);
    const q = bar.querySelector(".q"), txt = "Senna Fanpage", t0 = s.start + 0.55;
    [...txt].forEach((_, i) => ev(t0 + i * 0.09, "type"));
    const tc = t0 + txt.length * 0.09 + 0.35; ev(tc, "click");
    s.up.push((t) => {
      bg.style.opacity = clamp((t - s.start) / 0.3);
      const r = (t - s.start - 0.2) / 0.4; bar.style.opacity = clamp(r);
      bar.style.transform = `translateY(${((1 - back(r)) * 80).toFixed(1)}px) scale(${t > tc && t < tc + 0.12 ? 0.97 : 1})`;
      const n = clamp(Math.floor((t - t0) / 0.09) + 1, 0, txt.length);
      q.innerHTML = txt.slice(0, t < t0 ? 0 : n) + (Math.floor(t * 3) % 2 === 0 ? '<span class="caret2"></span>' : "");
    });
  }

  scenes.forEach((s) => {
    const d = s.d;
    if (d.end) buildEnd(s);
    else if (d.mat) buildMat(s);
    else if (d.split) buildSplit(s);
    else if (d.focus) buildFocus(s);
    else if (d.rack) buildRack(s);
    else if (d.full) buildFull(s);
    else errors.push(`cena ${s.k}: sem conteúdo`);
    (d.fx || []).forEach((fx) => {
      if (fx.t === "stack") buildStack(s.layer, fx, s);
      else if (fx.t === "big") buildBig(s.layer, fx, s);
      else if (fx.t === "name") buildName(s.layer, fx, s);
      else if (fx.t === "panel") buildPanel(s.layer, fx, s);
      else if (fx.t === "bracket") buildBracket(s.layer, fx, s);
      else if (fx.t === "black") { const e = el("div", "black", s.layer), t0 = at(fx, s.start), dd = fx.dur || 0.8; s.up.push((t) => { e.style.opacity = eio((t - t0) / dd).toFixed(3); }); }
      else if (fx.t === "shake") { ev(at(fx, s.start), "impact_soft"); }
      else if (fx.t === "cap") {      // fala original (Galvão): frase por frase, no centro embaixo
        const box = el("div", "cap", s.layer);
        const its = fx.items.map((it, j) => ({ ...it, t0: s.start + it.dt, t1: fx.items[j + 1] ? s.start + fx.items[j + 1].dt : s.end - 0.1 }));
        s.up.push((t) => { const it = its.filter((x) => t >= x.t0 && t < x.t1).pop();
          if (!it) { box.style.opacity = 0; return; }
          if (box.dataset.k !== it.text) { box.dataset.k = it.text; box.innerHTML = it.text; }
          const q = eo((t - it.t0) / 0.25); box.style.opacity = q.toFixed(3);
          box.style.transform = `translate(-50%, ${((1 - q) * 30).toFixed(1)}px)`; box.style.filter = q < 1 ? `blur(${((1 - q) * 8).toFixed(1)}px)` : "none"; });
      }
      else errors.push("efeito desconhecido: " + fx.t);
    });
    if (s.tr === "black") { const b = el("div", "black", s.layer); s.up.push((t) => { b.style.opacity = (1 - eio((t - s.start) / 0.7)).toFixed(3); }); }
  });
  // tremidas (no impacto das palavras gigantes e onde a cena pedir)
  const SHAKES = [];
  scenes.forEach((s) => (s.d.fx || []).forEach((fx) => { if (fx.t === "shake") SHAKES.push(at(fx, s.start)); }));

  // ------------------------------------------------------------------ legenda dinâmica (só nas cenas sem texto próprio)
  const subsBox = el("div", "subs", stage), SUBS = [];
  const STOPW = new Set("a o e é as os um uma de da do das dos em no na nos nas que com por para pra se ao à mais muito não seu sua ele ela eu já tão como mas".split(" "));
  const own = new Set();
  scenes.forEach((s) => {                         // colagem: o texto empilhado já é a legenda
    if ((s.d.mat || s.d.focus) && !s.d.subs) { const w1 = s.next ? s.next.d.w : words.length; for (let i = s.d.w; i < w1; i++) own.add(i); }
    const sts = [...(s.d.fx || []), ...((s.d.mat && s.d.mat.items) || [])].filter((x) => x.t === "stack");
    sts.forEach((st) => st.lines.forEach((L) => { if (!L.text) for (let i = L.w0; i <= L.w1; i++) own.add(i); }));
  });
  {
    const em = new Set(); SCENES.forEach((d) => (d.em || []).forEach((i) => em.add(i)));
    const starts = new Set(SCENES.map((d) => d.w));
    const last = SCENES[SCENES.length - 1].end ? SCENES[SCENES.length - 1].w : words.length;
    let cur = [];
    const flush = () => { if (cur.length) SUBS.push(cur); cur = []; };
    for (let i = 0; i < last; i++) {
      if (own.has(i)) { flush(); continue; }
      if (starts.has(i)) flush();
      cur.push(i);
      const w = words[i].w, n = cur.map((j) => words[j].w).join(" ").length;
      const stop = STOPW.has(w.toLowerCase().replace(/[^\p{L}]/gu, ""));
      const nxNum = i + 1 < last && /^\d/.test(words[i + 1].w);
      if (/[.:;!?”,]$/.test(w) || ((cur.length >= 3 || n > 15) && !(stop && n < 20) && !nxNum)) flush();
    }
    flush();
    const cl = (i) => words[i].w.replace(/[“”"—–]/g, "");
    const L = (i) => cl(i).length, isStop = (i) => STOPW.has(cl(i).toLowerCase().replace(/[^\p{L}]/gu, ""));
    SUBS.forEach((c, k) => {
      const box = el("div", "chunk", subsBox), next = SUBS[k + 1];
      const sc = scenes.filter((x) => x.start <= T(c[0])).pop(); if (sc && sc.d.focus) box.classList.add("dk");
      if (sc && (sc.d.subsLow || (sc.d.fx || []).some((f) => f.t === "big"))) box.classList.add("low");
      const t1 = next && T(next[0]) - TE(c[c.length - 1]) < 0.6 ? T(next[0]) - 0.05 : TE(c[c.length - 1]) + 0.35;
      let nb = c.length === 1 ? 1 : (c.length === 3 && L(c[1]) + L(c[2]) <= 8 && !isStop(c[2]) ? 2 : 1);
      if (c.length > 1 && isStop(c[c.length - 1])) nb = c.length;
      const emi = c.findIndex((i) => em.has(i));
      if (emi >= 0) nb = c.length - emi > 2 ? 1 : c.length - emi;
      const l1 = el("div", "l1", box), l2 = el("div", "l2", box);
      const big = c.slice(c.length - nb).map(cl).join(" ").length;
      l2.style.fontSize = Math.min(emi >= 0 ? 132 : 112, Math.round(1900 / Math.max(big, 6))) + "px";
      ev(T(c[0]) - 0.04, "sub");
      SUBS[k] = { t0: T(c[0]) - 0.04, t1, box, ws: c.map((i, j) => {
        const e = el("span", "sw" + (em.has(i) ? " em" : ""), j < c.length - nb ? l1 : l2);
        const tx = em.has(i) ? cl(i).toUpperCase() : cl(i).toLowerCase();
        return { s: T(i), e, inn: el("span", "in", e, tx) };
      }) };
    });
  }
  function renderSubs(t) {
    SUBS.forEach((c) => {
      const on = t >= c.t0 && t < c.t1;
      if (on !== c.on) { c.box.style.display = on ? "block" : "none"; c.on = on; }
      if (!on) return;
      c.ws.forEach((w) => {
        const q = clamp((t - w.s + 0.03) / 0.13); if (q === w.q) return; w.q = q;
        const k = eo(q); w.inn.style.transform = q < 1 ? `translateY(${((1 - k) * 105).toFixed(1)}%) scale(${(0.92 + 0.08 * k).toFixed(3)})` : "none"; w.inn.style.filter = q < 1 ? `blur(${((1 - k) * 8).toFixed(1)}px)` : "none";
      });
    });
  }

  // ------------------------------------------------------------------ quadro
  let ready = false;
  window.renderAt = async (t) => {
    if (!ready) { await Promise.all(["100px Anton", "500 100px Poppins", "600 100px Poppins", "700 100px Poppins", "800 100px Poppins"].map((f) => document.fonts.load(f))); await document.fonts.ready; ready = true; }
    pending.length = 0;
    let sh = 0; SHAKES.forEach((t0) => { const u = t - t0; if (u >= 0 && u < 0.35) sh = Math.max(sh, 1 - u / 0.35); });
    scenes.forEach((s) => {
      const post = s.next && s.next.tr !== "cut" && s.next.tr !== "black" && s.next.tr !== "dive" ? 0.4 : 0;
      const vis = t >= s.start - 0.001 && t < s.end + post;
      if (!vis) { if (s.shown) { s.layer.style.display = "none"; s.shown = false; } return; }
      if (!s.shown) { s.layer.style.display = "block"; s.shown = true; }
      const lt = t - s.start;
      let tr = "", op = 1, blur = 0;
      if (s.tr !== "cut" && s.tr !== "black" && s.tr !== "dive" && s.k > 0 && lt < 0.4) { const q = eio(lt / 0.4); op = q; blur = (1 - q) * 16; }
      if (s.tr === "cut" && s.k > 0 && lt < 0.3) blur = Math.max(blur, (1 - eo(lt / 0.3)) * 18);
      const tl = s.end - t, nx = s.next && s.next.tr !== "dive" && s.next.tr !== "black";
      if (nx && tl < 0.4) { const q = clamp(1 - tl / 0.4); blur = Math.max(blur, eio(q) * 16); }
      tr += " scale(1.03)";  // margem fixa: o desfoque nunca mostra borda (não muda ao longo do tempo)
      if (false && sh > 0) tr += ` translate(${(Math.sin(t * 91) * 14 * sh).toFixed(1)}px, ${(Math.cos(t * 77) * 10 * sh).toFixed(1)}px)`;
      s.layer.style.transform = tr || "none"; s.layer.style.opacity = op.toFixed(3);
      s.layer.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
      s.up.forEach((u) => u(t));
    });
    renderSubs(t);
    await Promise.all(pending);
  };
  window.getEvents = () => events.slice().sort((a, b) => a.t - b.t);
  window.getNeeds = () => [...NEED];
  window.getBokeh = () => ({});
  window.DURATION = DUR;
  window.ENGINE_ERRORS = errors;
  if (errors.length) console.error(errors.join("\n"));
  if (!/render/.test(location.search)) {
    const m = location.search.match(/t=([\d.]+)/); const t = m ? parseFloat(m[1]) : 0;
    const t0 = performance.now() - t * 1000;
    const loop = async () => { await renderAt((performance.now() - t0) / 1000 % DUR); requestAnimationFrame(loop); };
    if (!/still/.test(location.search)) loop(); else renderAt(t);
  }
})();
