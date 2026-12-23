// Motor 16:9 (1920x1080): renderAt(t) desenha o quadro do instante t; getEvents() lista os efeitos sonoros.
// Cenas em scenes.js, por índice de palavra da narração (timing.js).
(() => {
  const W = 1920, H = 1080;
  const words = TIMING.words;
  const T = (i) => words[Math.min(i, words.length - 1)].s;
  const TE = (i) => words[Math.min(i, words.length - 1)].e;
  const DUR = TIMING.duration;
  const stage = document.getElementById("stage");
  const FILES = window.FILES || {}, PHOTOS = window.PHOTOS || {};
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const eo = (p) => 1 - Math.pow(1 - clamp(p), 3);
  const eio = (p) => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const back = (p) => { p = clamp(p); const c = 1.5; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
  const at = (o, d) => (o.atT != null ? o.atT : o.at != null ? T(o.at) - 0.05 : d);
  const until = (o, d) => (o.untilT != null ? o.untilT : o.until != null ? T(o.until) - 0.08 : d);
  const events = [], errors = [];
  const ev = (t, k, v) => events.push({ t: +Math.max(0, t).toFixed(3), k, v });

  // ------------------------------------------------------------------ quadros da fonte e fotos
  const NEED = new Set(), DRY = /dry/.test(location.search), pending = [];
  function frameSrc(fid, srcT) {
    if (!FILES[fid]) { errors.push("arquivo desconhecido: " + fid); return ""; }
    const n = Math.max(0, Math.round(srcT * 30)); NEED.add(fid + "|" + n);
    return `assets/frames/${fid}/${String(n).padStart(6, "0")}.jpg`;
  }
  function setImg(img, src) { if (!DRY && img.dataset.src !== src) { img.dataset.src = src; img.src = src; pending.push(img.decode().catch(() => {})); } }
  const photoAR = (n) => { const p = PHOTOS[n]; if (!p) { errors.push("foto desconhecida: " + n); return 1.5; } return p.w / p.h; };

  function makeMedia(parent) {
    const box = el("div", "media", parent);
    const bg = el("img", "bg", box), fg = el("img", "fg", box), cover = el("img", "cover", box);
    [bg, fg, cover].forEach((i) => (i.decoding = "sync"));
    const shade = el("div", "shade", box), flash = el("div", "flash", box);
    return { box, bg, fg, cover, shade, flash };
  }
  // ar >= 1.55: imagem cobre a tela; mais estreita: imagem inteira no meio, cópia desfocada atrás (nunca faixa preta)
  function showMedia(m, src, ar, o) {
    const wide = o.fit === "cover" || (o.fit !== "pillar" && ar >= 1.55), z = o.z || 1, fx = o.fx ?? 0.5, fy = o.fy ?? 0.45;
    const filt = (o.gray ? "grayscale(1) contrast(1.12) " : "") + (o.blur > 0.05 ? `blur(${o.blur.toFixed(1)}px) ` : "") + (o.dark ? `brightness(${(1 - o.dark).toFixed(3)})` : "");
    m.cover.style.display = wide ? "block" : "none"; m.bg.style.display = m.fg.style.display = wide ? "none" : "block";
    if (wide) {
      setImg(m.cover, src);
      m.cover.style.objectPosition = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
      m.cover.style.transformOrigin = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
      m.cover.style.transform = `scale(${z.toFixed(4)})`; m.cover.style.filter = filt || "none";
    } else {
      setImg(m.bg, src); setImg(m.fg, src);
      const w = H * ar; m.fg.style.width = w.toFixed(1) + "px"; m.fg.style.marginLeft = (-w / 2).toFixed(1) + "px";
      m.fg.style.transformOrigin = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
      m.fg.style.transform = `scale(${z.toFixed(4)})`; m.fg.style.filter = filt || "none";
      m.bg.style.filter = `blur(34px) brightness(.5) saturate(.85)${o.gray ? " grayscale(1)" : ""}`;
    }
  }

  // ------------------------------------------------------------------ cenas
  const scenes = SCENES.map((d, k) => ({ d, k, start: k === 0 ? 0 : d.end ? TE(d.w - 1) + 0.3 : T(d.w) - 0.12, layer: el("div", "scene", stage), up: [] }));
  scenes.forEach((s, k) => {
    s.next = scenes[k + 1]; s.end = s.next ? s.next.start : DUR; s.layer.style.zIndex = 2 + k;
    s.tr = s.d.tr || (k === 0 ? "cut" : "whip");
    if (k > 0) ev(s.start - 0.05, s.tr === "fade" || s.tr === "black" ? "whoosh" : "whip");
    if (s.d.muffle) ev(s.start, "muffle", (s.d.muffleT || s.end) - s.start);
    if (s.d.open) ev(s.start, "open");
  });

  // filmagem/foto em tela cheia, com cortes internos
  function buildMedia(s) {
    const d = s.d, m = makeMedia(s.layer);
    if (d.dim) m.shade.style.background = "rgba(0,0,0,.35)";
    const base = d.video ? Object.assign({ kind: "v" }, d.video) : Object.assign({ kind: "p" }, d.photo);
    const segs = [base].concat((d.cuts || []).map((c) => Object.assign({ kind: c.photo ? "p" : "v" }, c)));
    segs.forEach((g, i) => { g.t0 = i === 0 ? s.start : at(g); if (i > 0) ev(g.t0, g.flash ? "flash" : "cut"); });
    segs.forEach((g, i) => {
      g.t1 = i + 1 < segs.length ? segs[i + 1].t0 : s.end;
      if (g.kind === "v") {
        g.f = g.f || base.f; g.speed = g.speed ?? 1;
        const fz = g.freeze != null ? T(g.freeze) : g.t1;
        ev(g.t0, "src", { dur: Math.max(0, Math.min(g.t1, fz) - g.t0), src: g.src, speed: g.speed, file: FILES[g.f] && FILES[g.f].path, car: !!g.car, vol: g.vol ?? 1 });
      }
      if (g.kind === "p") { g.name = g.photo || g.name; }
    });
    s.up.push((t) => {
      let g = segs[0]; segs.forEach((x) => { if (t >= x.t0) g = x; });
      const p = eio((t - g.t0) / Math.max(0.6, g.t1 - g.t0 + 0.3));
      const z0 = g.z0 ?? (g.kind === "p" ? 1.0 : 1.06), z1 = g.z1 ?? (g.kind === "p" ? 1.09 : 1.0);
      const cp = g === segs[0] ? 1 : clamp((t - g.t0) / 0.28);
      const z = lerp(z0, z1, p) * lerp(1.035, 1, eo(cp));
      let src, ar;
      if (g.kind === "v") {
        const fz = g.freeze != null ? T(g.freeze) : null, tt = fz && t > fz ? fz : t;
        src = frameSrc(g.f, g.src + Math.max(0, tt - g.t0) * g.speed); ar = FILES[g.f].ar;
      } else { src = `assets/fotos/hd/${g.name}.jpg`; ar = photoAR(g.name); }
      const fx = g.fx1 != null ? lerp(g.fx ?? 0.5, g.fx1, p) : g.fx, fy = g.fy1 != null ? lerp(g.fy ?? 0.45, g.fy1, p) : g.fy;
      showMedia(m, src, ar, { z, fx, fy, gray: g.gray ?? d.gray, dark: g.dark || 0, fit: g.fit });
      const fl = g === segs[0] ? 0 : (g.flash ? 0.9 : 0.28) * (1 - clamp((t - g.t0) / (g.flash ? 0.25 : 0.14)));
      m.flash.style.opacity = fl.toFixed(3);
    });
  }

  // pôster: papel claro, círculo vermelho, recorte do piloto, palavra gigante atrás
  function buildPoster(s) {
    const P = s.d.poster, box = el("div", "poster", s.layer);
    el("div", "grain", box);
    const giants = (P.giant || []).map((g) => {
      const e = el("div", "giant", box, g.text);
      if (g.x != null) Object.assign(e.style, { left: (g.x - 1500) + "px", right: "auto", width: "3000px" });
      Object.assign(e.style, { top: (g.y ?? 170) + "px", fontSize: (g.size || 520) + "px", color: g.color || "#141414", opacity: g.op ?? 1 });
      const t0 = at(g, s.start + 0.1); ev(t0, "impact");
      return { e, t0, g };
    });
    const cuts = (P.cuts || []).map((c, i) => {
      const r = c.r || 330, cx = c.cx ?? c.x, cy = c.cy ?? 600;
      const circ = el("div", "circ", box), ring = el("div", "ring", box);
      Object.assign(circ.style, { width: 2 * r + "px", height: 2 * r + "px", left: cx - r + "px", top: cy - r + "px" });
      Object.assign(ring.style, { width: 2 * r + 120 + "px", height: 2 * r + 120 + "px", left: cx - r - 60 + "px", top: cy - r - 60 + "px" });
      const img = el("img", "cut", box); img.decoding = "sync";
      const info = PHOTOS[c.photo] || {}, cw = info.cw || 1, ch = info.ch || 1, h = c.h || 900, w = h * cw / ch;
      Object.assign(img.style, { height: h + "px", width: w.toFixed(1) + "px", left: (c.x - w / 2).toFixed(1) + "px" });
      if (c.bottom != null) img.style.bottom = c.bottom + "px";
      setImg(img, `assets/fotos/cut/${c.photo}.png`);
      const t0 = at(c, s.start + 0.05 + i * 0.25); ev(t0 - 0.02, "shine");
      return { circ, ring, img, t0, c };
    });
    const cards = (P.cards || []).map((c, i) => {
      const e = el("div", "pcard", box), img = el("img", "", e); img.decoding = "sync";
      const ar = photoAR(c.photo), w = c.w || 640, h = c.h || Math.round(w / Math.min(ar, 1.5));
      Object.assign(e.style, { left: (c.x - w / 2) + "px", top: (c.y - h / 2) + "px", width: w + "px", height: h + "px" });
      img.style.objectPosition = `${((c.fx ?? 0.5) * 100).toFixed(1)}% ${((c.fy ?? 0.4) * 100).toFixed(1)}%`;
      setImg(img, `assets/fotos/hd/${c.photo}.jpg`);
      const t0 = at(c, s.start + 0.2 + i * 0.25); ev(t0 - 0.02, "shine");
      return { e, img, t0, c };
    });
    const labs = (P.labels || []).map((l) => {
      const e = el("div", "lab", box, l.text + (l.sub ? `<small>${l.sub}</small>` : ""));
      Object.assign(e.style, { left: (l.x - 400) + "px", width: "800px", top: (l.y ?? 900) + "px" });
      const t0 = at(l, s.start + 0.4); ev(t0, "swish"); return { e, t0 };
    });
    ev(s.start - 0.3, "rise_short");
    s.up.push((t) => {
      const lt = t - s.start;
      box.style.transform = `scale(${(1 + 0.012 * lt).toFixed(4)})`;
      giants.forEach(({ e, t0, g }) => { const q = eo((t - t0) / 0.5);
        e.style.opacity = ((g.op ?? 1) * clamp((t - t0) / 0.25)).toFixed(3);
        e.style.transform = `translateX(${((g.drift ?? -1) * 14 * (t - t0)).toFixed(1)}px) scale(${lerp(1.18, 1, q).toFixed(4)})`;
        e.style.filter = q < 1 ? `blur(${((1 - q) * 16).toFixed(1)}px)` : "none"; });
      cuts.forEach(({ circ, ring, img, t0 }) => {
        const qc = back((t - (t0 - 0.12)) / 0.5), q = eo((t - t0) / 0.55);
        circ.style.transform = `scale(${Math.max(0, qc).toFixed(4)})`;
        ring.style.transform = `rotate(${(lt * 10).toFixed(2)}deg) scale(${Math.max(0, qc).toFixed(4)})`;
        img.style.opacity = clamp((t - t0) / 0.2).toFixed(3);
        img.style.transform = `translateY(${((1 - q) * 90).toFixed(1)}px) scale(${(1 + 0.02 * Math.max(0, t - t0)).toFixed(4)})`;
        img.style.transformOrigin = "50% 100%";
      });
      cards.forEach(({ e, img, t0, c }) => { const q = back((t - t0) / 0.55);
        e.style.opacity = clamp((t - t0) / 0.2).toFixed(3);
        e.style.transform = `translateY(${((1 - q) * 120).toFixed(1)}px) rotate(${((c.rot ?? 2) * q).toFixed(2)}deg)`;
        img.style.transform = `scale(${(1.02 + 0.02 * Math.max(0, t - t0)).toFixed(4)})`; });
      labs.forEach(({ e, t0 }) => { const q = eo((t - t0) / 0.4); e.style.opacity = clamp((t - t0) / 0.25).toFixed(3); e.style.transform = `translateY(${((1 - q) * 30).toFixed(1)}px)`; });
    });
  }

  // tela dividida: Senna de um lado, Schumacher do outro; no "iguais" a divisão some
  function buildSplit(s) {
    const S = s.d.split, tm = S.merge != null ? T(S.merge) - 0.05 : 1e9;
    const sides = ["l", "r"].map((k, i) => {
      const o = S[k], h = el("div", "half", s.layer); h.style.left = i * 960 + "px";
      const img = el("img", "", h); img.decoding = "sync"; setImg(img, `assets/fotos/hd/${o.photo}.jpg`);
      img.style.objectPosition = `${((o.fx ?? 0.5) * 100).toFixed(1)}% ${((o.fy ?? 0.4) * 100).toFixed(1)}%`;
      img.style.transformOrigin = img.style.objectPosition;
      const nm = o.name ? el("div", "nm", h, o.name) : null;
      return { h, img, nm, i };
    });
    const div = el("div", "divider", s.layer);
    ev(s.start + 0.02, "cut"); if (S.merge != null) ev(tm, "whoosh");
    s.up.push((t) => {
      const lt = t - s.start, q = eo(lt / 0.45), mq = eio((t - tm) / 0.6);
      sides.forEach(({ h, img, nm, i }) => {
        const dir = i ? 1 : -1;
        h.style.transform = `translateX(${(dir * (1 - q) * 300).toFixed(1)}px)`;
        img.style.transform = `scale(${(1.04 + 0.03 * lt / 4).toFixed(4)})`;
        img.style.filter = mq > 0 ? `grayscale(${mq.toFixed(3)}) contrast(${(1 + 0.12 * mq).toFixed(3)}) brightness(${(1 - 0.25 * mq).toFixed(3)})` : "none";
        if (nm) nm.style.opacity = (clamp((lt - 0.3) / 0.3) * (1 - mq)).toFixed(3);
      });
      div.style.transform = `scaleY(${(clamp(lt / 0.4) * (1 - mq)).toFixed(4)})`;
    });
  }

  // final: barra de busca digitando o nome da página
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

  // ------------------------------------------------------------------ elementos por cima
  function buildFx(s, fx) {
    const t0 = at(fx, s.start), t1 = until(fx, s.end + 0.05);
    if (fx.t === "title" || fx.t === "count") {
      const e = el("div", "title " + (fx.cls || ""), s.layer);
      Object.assign(e.style, { top: (fx.y ?? 330) + "px", fontSize: fx.size ? fx.size + "px" : "" });
      if (fx.t === "title") e.innerHTML = fx.text;
      ev(t0, fx.cls && fx.cls.includes("small") ? "swish" : "impact");
      const steps = fx.t === "count" ? Math.abs(fx.to - fx.from) : 0, cd = fx.dur || 1.2;
      if (steps) for (let i = 1; i <= Math.min(steps, 14); i++) ev(t0 + cd * Math.pow(i / Math.min(steps, 14), 0.7), "tick");
      s.up.push((t) => {
        if (t < t0 - 0.01 || t > t1 + 0.25) { e.style.display = "none"; return; }
        e.style.display = "block";
        const q = eo((t - t0) / 0.38), out = clamp((t - t1) / 0.22);
        e.style.opacity = (clamp((t - t0) / 0.18) * (1 - out)).toFixed(3);
        e.style.transform = `scale(${(lerp(1.22, 1, q) * (1 + 0.01 * (t - t0))).toFixed(4)})`;
        e.style.filter = q < 1 ? `blur(${((1 - q) * 18).toFixed(1)}px)` : "none";
        if (fx.t === "count") { const k = eo((t - t0) / cd); e.innerHTML = Math.round(lerp(fx.from, fx.to, k)) + (fx.suffix || ""); }
      });
    } else if (fx.t === "name") {
      const e = el("div", "name", s.layer, `<b>${fx.text}</b>${fx.sub ? `<i>${fx.sub}</i>` : ""}`);
      if (fx.y != null) e.style.top = fx.y + "px";
      ev(t0, "swish");
      s.up.push((t) => {
        if (t < t0 || t > t1 + 0.3) { e.style.display = "none"; return; }
        e.style.display = "block"; const q = eo((t - t0) / 0.4), out = clamp((t - t1) / 0.25);
        e.style.opacity = (clamp((t - t0) / 0.25) * (1 - out)).toFixed(3); e.style.transform = `translateY(${((1 - q) * 24).toFixed(1)}px)`;
      });
    } else if (fx.t === "hook") {
      const e = el("div", "hook", s.layer, fx.lines.map((l) => `<div>${l}</div>`).join(""));
      s.up.push((t) => { const out = clamp((t - t1) / 0.25); e.style.display = out >= 1 ? "none" : "block"; e.style.opacity = (1 - out).toFixed(3);
        e.style.transform = `scale(${(1 + 0.01 * t).toFixed(4)})`; });
    } else if (fx.t === "box") {
      const e = el("div", "box", s.layer, "<i></i><i></i><i></i><i></i>");
      const keys = fx.keys.map((k) => Object.assign({ tt: at(k, t0) }, k));
      ev(t0, "lock");
      s.up.push((t) => {
        if (t < t0 || t > t1 + 0.2) { e.style.display = "none"; return; }
        e.style.display = "block";
        let a = keys[0], b = keys[0]; keys.forEach((k, i) => { if (t >= k.tt) { a = k; b = keys[i + 1] || k; } });
        const p = b === a ? 0 : eio((t - a.tt) / Math.max(0.2, Math.min(0.6, b.tt - a.tt)));
        const x = lerp(a.x, b.x, b.tt - a.tt > 0.6 ? clamp((t - a.tt) / (b.tt - a.tt)) : p), y = lerp(a.y, b.y, b.tt - a.tt > 0.6 ? clamp((t - a.tt) / (b.tt - a.tt)) : p);
        const w = lerp(a.w || fx.w, b.w || fx.w, p), h = lerp(a.h || fx.h, b.h || fx.h, p);
        const q = eo((t - t0) / 0.3), sc = lerp(1.35, 1, q), out = clamp((t - t1) / 0.2);
        Object.assign(e.style, { left: (x - w / 2).toFixed(1) + "px", top: (y - h / 2).toFixed(1) + "px", width: w.toFixed(1) + "px", height: h.toFixed(1) + "px",
          opacity: (clamp((t - t0) / 0.15) * (1 - out)).toFixed(3), transform: `scale(${sc.toFixed(4)})` });
      });
    } else if (fx.t === "black") {
      const e = el("div", "black", s.layer), d = fx.dur || 0.8;
      s.up.push((t) => { e.style.opacity = eio((t - t0) / d).toFixed(3); });
    } else errors.push("efeito desconhecido: " + fx.t);
  }

  scenes.forEach((s) => {
    const d = s.d;
    if (d.end) buildEnd(s);
    else if (d.poster) buildPoster(s);
    else if (d.split) buildSplit(s);
    else if (d.video || d.photo) buildMedia(s);
    else errors.push(`cena ${s.k}: sem conteúdo`);
    (d.fx || []).forEach((fx) => buildFx(s, fx));
    if (s.tr === "black") { const b = el("div", "black", s.layer); s.up.push((t) => { b.style.opacity = (1 - eio((t - s.start) / 0.7)).toFixed(3); }); }
  });

  // ------------------------------------------------------------------ legenda dinâmica
  const subsBox = el("div", "subs", stage), SUBS = [];
  const STOPW = new Set("a o e é as os um uma de da do das dos em no na nos nas que com por para pra se ao à mais muito não seu sua ele ela eu já tão como mas".split(" "));
  {
    const em = new Set(); SCENES.forEach((d) => (d.em || []).forEach((i) => em.add(i)));
    const starts = new Set(SCENES.map((d) => d.w));
    const last = SCENES[SCENES.length - 1].end ? SCENES[SCENES.length - 1].w : words.length;
    let cur = [];
    const flush = () => { if (cur.length) SUBS.push(cur); cur = []; };
    for (let i = 0; i < last; i++) {
      if (starts.has(i)) flush();
      cur.push(i);
      const w = words[i].w, n = cur.map((j) => words[j].w).join(" ").length;
      const stop = STOPW.has(w.toLowerCase().replace(/[^\p{L}]/gu, ""));
      if (/[.:;!?”,]$/.test(w) || ((cur.length >= 3 || n > 16) && !(stop && n < 22))) flush();
    }
    flush();
    const clean = (i) => words[i].w.replace(/[“”"—–]/g, "").replace(/\.\.\.$/, "...");
    const L = (i) => clean(i).length, isStop = (i) => STOPW.has(clean(i).toLowerCase().replace(/[^\p{L}]/gu, ""));
    SUBS.forEach((c, k) => {
      const box = el("div", "chunk", subsBox), next = SUBS[k + 1];
      const t1 = next && T(next[0]) - TE(c[c.length - 1]) < 0.6 ? T(next[0]) - 0.05 : TE(c[c.length - 1]) + 0.35;
      let nb = c.length === 1 ? 1 : (c.length === 3 && L(c[1]) + L(c[2]) <= 8 && !isStop(c[2]) ? 2 : 1);
      if (c.length > 1 && isStop(c[c.length - 1])) nb = c.length;
      const emi = c.findIndex((i) => em.has(i));
      if (emi >= 0) nb = c.length - emi > 2 ? 1 : c.length - emi;
      const l1 = el("div", "l1", box), l2 = el("div", "l2", box);
      const big = c.slice(c.length - nb).map(clean).join(" ").length;
      l2.style.fontSize = Math.min(emi >= 0 ? 112 : 100, Math.round(1500 / Math.max(big, 5))) + "px";
      SUBS[k] = { t0: T(c[0]) - 0.04, t1, box, ws: c.map((i, j) => {
        const e = el("span", "sw" + (em.has(i) ? " em" : ""), j < c.length - nb ? l1 : l2);
        return { s: T(i), e, inn: el("span", "in", e, clean(i)) };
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
        const k = eo(q); w.inn.style.transform = q < 1 ? `translateY(${((1 - k) * 105).toFixed(1)}%) scale(${(0.92 + 0.08 * k).toFixed(3)})` : "none";
      });
    });
  }

  // ------------------------------------------------------------------ quadro
  let ready = false;
  window.renderAt = async (t) => {
    if (!ready) { await Promise.all(["100px Anton", "500 100px Poppins", "700 100px Poppins", "800 100px Poppins"].map((f) => document.fonts.load(f))); await document.fonts.ready; ready = true; }
    pending.length = 0;
    let cur = scenes[0];
    scenes.forEach((s) => {
      const post = s.next && s.next.tr === "fade" ? 0.6 : 0;
      const vis = t >= s.start - 0.001 && t < s.end + post;
      if (!vis) { if (s.shown) { s.layer.style.display = "none"; s.shown = false; } return; }
      if (!s.shown) { s.layer.style.display = "block"; s.shown = true; }
      if (t >= s.start) cur = s;
      const lt = t - s.start;
      let tr = "none", op = 1, blur = 0;
      if (s.tr === "whip" && lt < 0.2) { const q = eo(lt / 0.2); tr = `translateX(${((1 - q) * 90).toFixed(1)}px) scale(${lerp(1.08, 1, q).toFixed(4)})`; blur = (1 - q) * 16; }
      if (s.tr === "fade") op = eio(lt / 0.6);
      s.layer.style.transform = tr; s.layer.style.opacity = op.toFixed(3);
      s.layer.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "none";
      s.up.forEach((u) => u(t));
    });
    subsBox.classList.toggle("dark", !!cur.d.poster);
    subsBox.style.top = (cur.d.subsY ?? 790) + "px";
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
