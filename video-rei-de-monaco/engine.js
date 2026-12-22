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
    return { d, k, start, layer: el("div", "scene", stage), updaters: [], punch: [], next };
  });
  scenes.forEach((s, k) => {
    s.end = k + 1 < scenes.length ? scenes[k + 1].start : DUR;
    const pv = scenes[k - 1];
    if (s.d.video && s.d.video.cont && pv && pv.d.board) { const it = pv.d.board.items.find((i) => i.id === pv.d.board.cam.find((c) => c.item).item);
      const it0 = it.atT != null ? it.atT : T(it.at) - 0.08;
      s.d.video.src = it.src + Math.max(0, s.start - it0) * (it.speed || 1); s.d.enter = { type: "cont" }; s.d.video.nopull = true; s.d.video.wcx = 0.5; s.d.video.ww = 1750; }
    s.layer.style.zIndex = 2 + k;
    if (k > 0 && !s.d.enter) ev(s.start - 0.1, "whip");
    if (s.d.enter && s.d.enter.type === "cont") ev(s.start - 0.7, "whoosh");
    else if (s.d.enter) { ev(s.start - (s.d.enter.type === "reflex" ? 0.55 : 0.12), "rise_short"); ev(s.start, "shine"); ev(s.start + 0.02, "cut"); }
    if (s.d.muffle) ev(s.start, "muffle", s.end - s.start);
    if (s.d.open) { ev(s.start, "open"); ev(s.start, "heavy"); }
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
  const NEED = new Set(), BOKEH = {};               // quadros da fonte pedidos (para extrair só o necessário)
  const DRY = /dry/.test(location.search);
  const TRACKS = window.TRACKS || {};
  const pending = [];
  const fkey = (srcT, g) => `${g.file ? g.file + "-" : ""}${Math.max(0, Math.round(srcT * 30))}_${g.mode}${Math.round(g.cx * 100)}`;
  const PHOTOS = window.PHOTOS || {};
  function footageInto(vp) { const img = el("img", "", vp); img.decoding = "sync"; return { img }; }
  function setImg(img, src) { if (!DRY && img.dataset.src !== src) { img.dataset.src = src; img.src = src; pending.push(img.decode().catch(() => {})); } }
  function setFootage(f, srcT, extraScale, blur, cx = 0.5) {
    const key = fkey(srcT, { mode: "x", cx }); NEED.add(key);
    setImg(f.img, `assets/frames/f_${key}.jpg`);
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
  // rig = quadro vertical 1216x2160 encaixado em .full (1200x2040): 1200x2132, centrado
  const RIG = { w: 1200, h: 2132, top: -46 };
  function makeRig(box) {
    const rig = el("div", "rig", box);
    Object.assign(rig.style, { width: RIG.w + "px", height: RIG.h + "px", top: RIG.top + "px" });
    return rig;
  }
  function buildFull(s) {
    const v = s.d.video;
    const box = el("div", "full", s.layer);
    const rig = makeRig(box);
    const wbg = el("img", "wbg", rig), wfg = el("img", "wfg", rig);
    const wsh = el("img", "wfg bk", rig); wsh.decoding = "sync";
    const img = el("img", "", rig); img.decoding = "sync"; wbg.decoding = wfg.decoding = "sync";
    el("div", "shade" + (v.dim ? " dim" : ""), box);
    const flash = el("div", "flash", box);
    // camada de recorte (silhueta do objeto) por cima dos títulos
    let cutBox = null, cutRig = null, cutImg = null;
    if (v.behind || v.freeze != null) {
      cutBox = el("div", "full cut", s.layer); cutRig = makeRig(cutBox);
      cutImg = el("img", "", cutRig); cutImg.decoding = "sync";
    }
    const mkseg = (c, t, cut) => ({ t, src: c.src || 0, speed: c.speed || v.speed || 1, cx: c.cx ?? 0.5, mode: c.photo ? "photo" : (c.track || "x"),
      ramp: c.ramp, file: c.file, photo: c.photo, pcx: c.pcx ?? v.pcx, ww: c.ww || v.ww || 1600, cut, flash: c.flash, gray: c.gray ?? (c.photo && c !== v ? false : v.gray), bokeh: c.bokeh ?? (c === v ? v.bokeh : null), wcx: c.wcx ?? (c.src != null || c.photo ? c.wcx : v.wcx) });
    const segs = [mkseg(v, s.start, false)].concat((v.cuts || []).map((c) => mkseg(c, c.atT != null ? c.atT : T(c.at) - 0.04, true)));
    segs.forEach((g) => g.cut && ev(g.t, g.flash ? "flash" : "cut"));
    const tFz = v.freeze != null ? T(v.freeze) : null;
    if (tFz) { ev(tFz - 0.4, "charge"); ev(tFz, "flash"); ev(tFz + 0.02, "hit"); }
    segs.forEach((g, i) => { if (g.photo) return; const e = i + 1 < segs.length ? segs[i + 1].t : s.end;
      const fz = tFz && tFz < e ? tFz : e; ev(g.t, "src", { dur: Math.max(0, fz - g.t), src: g.src, speed: g.speed, file: g.file || null, track: g.mode, scene: s.k }); });
    s.rig = { rig, cutRig, segs, key: null };
    s.updaters.push((t) => {
      let g = segs[0]; segs.forEach((x) => { if (t >= x.t) g = x; });
      const tt = tFz && t > tFz ? tFz : t;
      const lt = tt - g.t, p = (t - s.start) / Math.max(0.5, s.end - s.start);
      let k = lt;
      if (g.ramp) { const [r0, r1, sp] = g.ramp; const a = T(r0) - g.t, b = T(r1) - g.t;
        k = lt < a ? lt : lt < b ? a + (lt - a) * sp : a + (b - a) * sp + (lt - b); }
      const srcT = g.src + Math.max(0, k) * g.speed;
      let key, src_;
      if (g.photo) { key = "photo:" + g.photo + (g.pcx != null ? "@" + g.pcx : ""); src_ = `assets/fotos/hd/${g.photo}.jpg`; }
      else { key = fkey(srcT, g); NEED.add(key); src_ = `assets/frames/f_${key}.jpg`; }
      s.rig.key = key;
      const wide = g.mode === "w";
      img.style.display = wide ? "none" : "block"; wbg.style.display = wfg.style.display = wide ? "block" : "none";
      if (wide) { setImg(wbg, src_); setImg(wfg, src_); wfg.style.width = g.ww + "px";
        // carro sempre no centro: desloca a imagem nítida conforme a posição do carro na fonte
        const wx = TRACKS && TRACKS["wx_" + key], lim = (g.ww - 1080) / 2 + 60;
        const wc = g.wcx != null ? g.wcx : wx;
        const sh = wc != null ? Math.max(-lim, Math.min(lim, (0.5 - wc) * g.ww)) : 0;
        wfg.style.marginLeft = (-g.ww / 2 + sh).toFixed(1) + "px";
        if (g.bokeh != null) { BOKEH[key] = g.bokeh; setImg(wsh, src_); wsh.style.width = wfg.style.width; wsh.style.marginLeft = wfg.style.marginLeft;
          const mk = `url(assets/masks/b_${key}.png)`; if (wsh.dataset.mk !== mk) { wsh.dataset.mk = mk; wsh.style.webkitMaskImage = mk; wsh.style.webkitMaskSize = "100% 100%"; } } }
      else setImg(img, src_);
      if (g.photo) {                                   // foto: centra o rosto/objeto
        const P = PHOTOS[g.photo] || { w: 1, h: 1, box: null }, b = P.box || [0.3, 0.2, 0.7, 0.8];
        const fx = Math.min(1, (RIG.w / RIG.h) / (P.w / P.h)), fy = Math.min(1, (P.w / P.h) / (RIG.w / RIG.h));
        const cxp = g.pcx != null ? g.pcx : (b[0] + b[2]) / 2, cyp = b[1] + (b[3] - b[1]) * 0.3;
        const ox = fx < 1 ? clamp((cxp - fx / 2) / (1 - fx)) * 100 : 50, oy = fy < 1 ? clamp((cyp - fy / 2) / (1 - fy)) * 100 : 50;
        img.style.objectFit = "cover"; img.style.objectPosition = `${ox.toFixed(1)}% ${oy.toFixed(1)}%`;
        g.maskPos = `${ox.toFixed(1)}% ${oy.toFixed(1)}%`;
      } else { img.style.objectFit = "fill"; }
      const fz = tFz && t > tFz ? eo((t - tFz) / 0.3) : 0;
      const zoom = lerp(Math.min(v.z0 || 1.05, 1.06), Math.min(v.z1 || 1.0, 1.06), eio(p)) * (1 + 0.08 * fz);
      const pull = v.nopull ? 1 : clamp((t - s.start) / 0.5), cp = g.cut ? clamp(lt / 0.3) : 1;
      const sc = zoom * lerp(1.06, 1, eo(pull)) * lerp(1.03, 1, eo(cp));
      const blur = (1 - eo(pull)) * 8 + (v.dim ? 5 : 0);
      const tr = `scale(${sc.toFixed(4)})`;
      rig.style.transform = tr;
      const bk = wide && g.bokeh != null; wsh.style.display = bk ? "block" : "none";
      wfg.style.filter = ((blur > 0.05 || bk) ? `blur(${(blur + (bk ? 7 : 0)).toFixed(1)}px) ` : "") + (bk ? "brightness(.8) " : "") + (g.gray ? "grayscale(1) contrast(1.15)" : "") || "none";
      if (bk) wsh.style.filter = (blur > 0.05 ? `blur(${blur.toFixed(1)}px) ` : "") + (g.gray ? "grayscale(1) contrast(1.15)" : "") || "none";
      wbg.style.opacity = 1; if (g.gray) wbg.style.filter = "blur(18px) brightness(.72) grayscale(1)"; else wbg.style.filter = "";
      img.style.filter = (blur > 0.05 ? `blur(${blur.toFixed(1)}px) ` : "") + (g.gray ? "grayscale(1) contrast(1.15) " : "") + (fz ? `grayscale(${fz.toFixed(2)}) brightness(${(1 - 0.45 * fz).toFixed(2)}) contrast(1.15)` : "");
      if (cutImg) {
        const hasMask = g.photo ? true : g.mode !== "x" && g.mode !== "w" && (DRY || TRACKS[key]);
        const on = hasMask && (v.behind || fz > 0);
        cutBox.style.display = on ? "block" : "none";
        if (on) {
          setImg(cutImg, src_);
          const mk = g.photo ? `url(assets/fotos/hd/${g.photo}_m.png)` : `url(assets/masks/m_${key}.png)`;
          if (cutImg.dataset.mk !== mk) { cutImg.dataset.mk = mk; cutImg.style.webkitMaskImage = mk; }
          if (g.photo) { cutImg.style.objectFit = "cover"; cutImg.style.objectPosition = g.maskPos; cutImg.style.webkitMaskSize = "cover"; cutImg.style.webkitMaskPosition = g.maskPos; }
          else { cutImg.style.objectFit = "fill"; cutImg.style.webkitMaskSize = "100% 100%"; cutImg.style.webkitMaskPosition = "0 0"; }
          cutRig.style.transform = tr;
          cutImg.style.filter = (blur > 0.05 ? `blur(${blur.toFixed(1)}px) ` : "") + (fz ? `drop-shadow(0 0 ${(10 * fz).toFixed(1)}px #fff) drop-shadow(0 0 2px #fff)` : "");
        }
      }
      const fl = Math.max(s.k > 0 ? 0.55 * (1 - clamp((t - s.start) / 0.22)) : 0, g.cut ? (g.flash ? 0.95 : 0.4) * (1 - clamp(lt / (g.flash ? 0.25 : 0.16))) : 0, fz ? 0.8 * (1 - clamp((t - tFz) / 0.12)) : 0);
      flash.style.opacity = fl.toFixed(3);
    });
  }

  // caixa do objeto rastreado, em px do palco da cena (antes da câmera)
  function trackBox(s) {
    const b = s.rig && TRACKS[s.rig.key]; if (!b) return null;
    const sc = parseFloat((s.rig.rig.style.transform.match(/scale\(([\d.]+)/) || [0, 1])[1]);
    const cx = 540, cy = 960;                                   // centro do rig no palco
    const X = (n) => cx + (n * RIG.w - RIG.w / 2) * sc, Y = (n) => cy + (n * RIG.h - RIG.h / 2) * sc;
    return [X(b[0]), Y(b[1]), X(b[2]), Y(b[3])];
  }

  // ------------------------------------------------------------- títulos grandes (atrás do objeto quando behind)
  function buildTitles(s) {
    const list = s.d.titles || [];
    list.forEach((ti, j) => {
      const nxt = list[j + 1], t0 = ti.atT != null ? ti.atT : T(ti.at) - 0.05;
      const t1 = ti.untilT != null ? ti.untilT : ti.until != null ? T(ti.until) - 0.06 : nxt ? (nxt.atT != null ? nxt.atT : T(nxt.at)) - 0.08 : s.end + WHIP;
      const e = el("div", "title " + (ti.style || ""), s.layer);
      Object.assign(e.style, { top: (ti.y ?? 520) + "px", fontSize: (ti.size || 300) + "px" });
      const letters = [...ti.text].map((ch) => el("span", "", e, ch === " " ? "&nbsp;" : ch));
      ev(t0, "swish");
      const drift = (j % 2 ? -1 : 1) * 70;
      s.updaters.push((t) => {
        if (t < t0 || t > t1 + 0.2) { e.style.display = "none"; return; }
        e.style.display = "block";
        const out = clamp((t - t1) / 0.2);
        const life = t - t0;
        e.style.transform = `translateX(calc(-50% + ${(drift * life).toFixed(1)}px)) scale(${(1 + 0.012 * life).toFixed(4)})`;
        e.style.letterSpacing = `${lerp(0.12, -0.01, eo(life / 0.6)).toFixed(3)}em`;
        e.style.opacity = (1 - out).toFixed(3);
        letters.forEach((l, i) => {
          const q = clamp((life - i * 0.035) / 0.32);
          l.style.opacity = q.toFixed(3);
          l.style.transform = `translateY(${((1 - eo(q)) * 90).toFixed(1)}px)`;
          l.style.filter = q < 1 ? `blur(${((1 - eo(q)) * 18).toFixed(1)}px)` : "none";
        });
      });
    });
  }

  // ------------------------------------------------------------- identificação (nome + função)
  function buildLower(s, fx) {
    const e = el("div", "lower", s.layer, `<i></i><b>${fx.name}</b><span>${fx.role}</span>`);
    Object.assign(e.style, { left: (fx.x ?? 70) + "px", top: (fx.y ?? 1180) + "px" });
    const bar = e.querySelector("i"), nm = e.querySelector("b"), rl = e.querySelector("span");
    const t0 = T(fx.at), t1 = fx.until != null ? T(fx.until) : s.end;
    ev(t0, "whoosh"); [...fx.role].forEach((_, i) => i % 3 === 0 && ev(t0 + 0.35 + i * 0.025, "type"));
    s.updaters.push((t) => {
      const q = (t - t0) / 0.35, out = clamp((t - t1) / 0.25);
      if (q <= 0) { e.style.display = "none"; return; }
      e.style.display = "block"; e.style.opacity = (1 - out).toFixed(3);
      bar.style.transform = `scaleY(${eo(q).toFixed(3)})`;
      nm.style.clipPath = `inset(0 ${((1 - eo((t - t0 - 0.12) / 0.4)) * 100).toFixed(1)}% 0 0)`;
      const n = clamp(Math.floor((t - t0 - 0.35) / 0.025), 0, fx.role.length);
      rl.textContent = fx.role.slice(0, n) || " ";
    });
  }

  // ------------------------------------------------------------- marcação que segue o objeto
  function buildTrack(s, fx) {
    const r = el("div", "reticle trk", s.layer, `<i></i><i></i><i></i><i></i><div class="rl">${fx.label}</div><div class="rs"></div>`);
    const rs = r.querySelector(".rs");
    const t0 = T(fx.at), t1 = fx.until != null ? T(fx.until) : s.end;
    ev(t0, "lock");
    let sm = null;
    s.updaters.push((t) => {
      const b = trackBox(s), q = (t - t0) / 0.3, out = clamp((t - t1) / 0.2);
      if (!b || q <= 0 || out >= 1) { r.style.display = "none"; return; }
      const pad = 26; const nb = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
      sm = sm ? sm.map((v, i) => lerp(v, nb[i], 0.35)) : nb;
      r.style.display = "block";
      Object.assign(r.style, { left: sm[0].toFixed(1) + "px", top: sm[1].toFixed(1) + "px", width: (sm[2] - sm[0]).toFixed(1) + "px", height: (sm[3] - sm[1]).toFixed(1) + "px" });
      r.style.opacity = ((q < 1 && Math.floor(t * 30) % 2) ? 0.4 : 1) * (1 - out);
      r.style.transform = `scale(${lerp(1.4, 1, eo(q)).toFixed(3)})`;
      const n = clamp(Math.floor((t - t0 - 0.25) / 0.03), 0, fx.sub.length);
      rs.textContent = fx.sub.slice(0, n) || " ";
    });
  }

  // ------------------------------------------------------------- mapa do circuito de Mônaco (estilizado)
  const MONACO = [[250,520],[420,470],[470,400],[560,300],[650,212],[722,200],[762,248],[805,300],[862,326],[832,372],[862,420],[900,470],
                  [780,540],[640,560],[585,578],[555,556],[470,598],[400,610],[360,590],[262,622],[228,592],[215,550]];
  const MAPLAB = { 1: "SAINTE DÉVOTE", 5: "CASINO", 8: "LOEWS", 11: "PORTIER", 12: "TÚNEL", 17: "PISCINE" };
  function crPath(P) {            // Catmull-Rom fechado -> Bézier
    let d = `M${P[0][0]},${P[0][1]}`;
    for (let i = 0; i < P.length; i++) {
      const p0 = P[(i - 1 + P.length) % P.length], p1 = P[i], p2 = P[(i + 1) % P.length], p3 = P[(i + 2) % P.length];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]},${p2[1]}`;
    }
    return d;
  }
  function buildMap(s, fx) {
    const NS = "http://www.w3.org/2000/svg";
    const box = el("div", "map", s.layer);
    Object.assign(box.style, { left: (fx.x ?? 40) + "px", top: (fx.y ?? 230) + "px", width: (fx.w ?? 1000) + "px" });
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "180 160 760 500"); box.appendChild(svg);
    const mk = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); svg.appendChild(e); return e; };
    const d = crPath(MONACO);
    mk("path", { d, fill: "none", stroke: "rgba(0,0,0,.55)", "stroke-width": 30, "stroke-linejoin": "round" });
    const line = mk("path", { d, fill: "none", stroke: "#fff", "stroke-width": 11, "stroke-linejoin": "round", "stroke-linecap": "round" });
    const L = line.getTotalLength();
    line.style.strokeDasharray = L;
    const car = mk("circle", { r: 13, fill: "#ffd21f", stroke: "#111", "stroke-width": 4 });
    const hi = fx.highlight != null ? MONACO[fx.highlight] : null;
    const ring = hi ? mk("circle", { cx: hi[0], cy: hi[1], r: 30, fill: "none", stroke: "#ff3b2f", "stroke-width": 8 }) : null;
    const labs = Object.entries(MAPLAB).map(([i, txt]) => {
      const p = MONACO[i], red = +i === fx.highlight;
      const tx = mk("text", { x: p[0] + (p[0] > 700 ? 26 : -26), y: p[1] - 22, "text-anchor": p[0] > 700 ? "start" : "end",
        fill: red ? "#ff3b2f" : "#fff", "font-family": "InterV", "font-weight": 900, "font-size": red ? 34 : 22, "letter-spacing": 2 });
      tx.textContent = txt; return { tx, i: +i, red };
    });
    const cap = el("div", "maplab", box, fx.label || "");
    const t0 = T(fx.at), t1 = fx.until != null ? T(fx.until) : s.end;
    ev(t0, "whoosh"); if (hi) ev(t0 + 0.9, "lock");
    s.updaters.push((t) => {
      const q = (t - t0) / 1.1, out = clamp((t - t1) / 0.25);
      if (t < t0 || out >= 1) { box.style.display = "none"; return; }
      box.style.display = "block"; box.style.opacity = (clamp(q * 3) * (1 - out)).toFixed(3);
      line.style.strokeDashoffset = (L * (1 - eio(q))).toFixed(1);
      const pt = line.getPointAtLength((((t - t0) * 0.22) % 1) * L);
      car.setAttribute("cx", pt.x.toFixed(1)); car.setAttribute("cy", pt.y.toFixed(1));
      car.style.opacity = q > 1 ? 1 : 0;
      labs.forEach((l, k) => { l.tx.style.opacity = clamp((q - 0.4 - k * 0.08) * 3).toFixed(2); });
      if (ring) { const r = (t - t0 - 0.9); ring.style.opacity = r > 0 ? 1 : 0; ring.setAttribute("r", (30 + 14 * Math.abs(Math.sin(r * 4))).toFixed(1)); }
      cap.style.opacity = clamp((q - 0.6) * 3).toFixed(2);
    });
  }

  // ------------------------------------------------------------- pôster editorial (papel, círculo vermelho, recorte P&B)
  function buildPoster(s) {
    const po = s.d.poster, P = PHOTOS[po.photo] || { w: 1, h: 1, box: [0.3, 0.2, 0.7, 0.9] }, b = P.box || [0.3, 0.2, 0.7, 0.9];
    const bg = el("div", "pbg", s.layer);
    const circ = el("div", "pcirc", s.layer);
    const r = po.r || 380; Object.assign(circ.style, { width: 2 * r + "px", height: 2 * r + "px", left: 540 - r + (po.cxo || 0) + "px", top: (po.cy || 900) - r + "px" });
    const NS = "http://www.w3.org/2000/svg";
    const deco = document.createElementNS(NS, "svg"); deco.setAttribute("class", "pdeco"); deco.setAttribute("viewBox", "0 0 1080 1920"); s.layer.appendChild(deco);
    const mk = (tag, at) => { const e = document.createElementNS(NS, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); deco.appendChild(e); return e; };
    const ring1 = mk("circle", { cx: 540, cy: po.cy || 900, r: r + 150, fill: "none", stroke: "rgba(20,20,20,.35)", "stroke-width": 2 });
    const ring2 = mk("circle", { cx: 540, cy: po.cy || 900, r: r + 60, fill: "none", stroke: "#d8261c", "stroke-width": 4, "stroke-dasharray": "2 16", "stroke-linecap": "round" });
    const dot = mk("circle", { r: 26, fill: "#d8261c" });
    mk("line", { x1: 70, y1: 330, x2: 1010, y2: 330, stroke: "rgba(20,20,20,.25)", "stroke-width": 2 });
    mk("line", { x1: 70, y1: 1700, x2: 1010, y2: 1700, stroke: "rgba(20,20,20,.25)", "stroke-width": 2 });
    const meta = el("div", "pmeta", s.layer, po.meta || "");
    // recorte: altura fixa, centrado no objeto
    const H = po.h || 1650, Wd = H * P.w / P.h;
    const cut = el("img", "pcut", s.layer); cut.decoding = "sync";
    const cxp = (b[0] + b[2]) / 2;
    Object.assign(cut.style, { height: H + "px", width: Wd + "px", left: (540 + (po.cxo || 0) - cxp * Wd) + "px", top: (po.top ?? (1920 - H + 40)) + "px",
      webkitMaskImage: `url(assets/fotos/hd/${po.photo}_m.png)`, webkitMaskSize: "100% 100%" });
    setImg(cut, `assets/fotos/hd/${po.photo}.jpg`);
    ev(s.start + 0.05, "rise"); ev(s.start + 0.15, "whoosh"); ev(s.start + 0.45, "shine");
    s.updaters.push((t) => {
      const lt = t - s.start;
      const q = eo(lt / 0.55), q2 = eo((lt - 0.15) / 0.6);
      circ.style.transform = `scale(${lerp(0.2, 1, back(clamp(lt / 0.5))).toFixed(3)})`;
      cut.style.transform = `translateY(${((1 - q2) * 160).toFixed(1)}px) scale(${(1 + 0.02 * lt).toFixed(4)})`;
      cut.style.opacity = clamp(q2 * 2).toFixed(3);
      ring1.style.opacity = q; ring2.style.opacity = q;
      ring2.setAttribute("transform", `rotate(${(lt * 12).toFixed(2)} 540 ${po.cy || 900})`);
      const a = lt * 0.9 - 1.2; dot.setAttribute("cx", (540 + Math.cos(a) * (r + 150)).toFixed(1)); dot.setAttribute("cy", ((po.cy || 900) + Math.sin(a) * (r + 150)).toFixed(1));
      meta.style.opacity = clamp((lt - 0.3) / 0.3).toFixed(2);
    });
  }

  // ------------------------------------------------------------- moldura editorial fixa (microtexto, código de barras, contador)
  const hud = el("div", "hud", stage);
  {
    const bars = Array.from({ length: 34 }, (_, i) => `<i style="width:${1 + Math.floor(hash(i + 3) * 4)}px"></i>`).join("");
    hud.innerHTML = `<div class="tl">MONACO GRAND PRIX<br><span>MONTE CARLO · 15.05.1988</span></div>
      <div class="tr"><b class="cnt">01</b><span>/ ${String(SCENES.length - 1).padStart(2, "0")}</span><em></em></div>
      <div class="bl"><div class="bc">${bars}</div><span>ARCHIVE · 16MM</span></div>
      <div class="br"><span class="tc">00:00:00</span><br>A. SENNA — McLAREN MP4/4</div>
      <div class="frame"></div>`;
  }
  const hudCnt = hud.querySelector(".cnt");
  function renderHud(t) {
    let k = 0; scenes.forEach((s) => { if (t >= s.start && !s.d.end) k = s.k; });
    const end = scenes[scenes.length - 1]; const off = t > end.start ? clamp((t - end.start) / 0.3) : 0;
    hud.style.opacity = 0; hud.style.display = "none";
    hudCnt.textContent = String(k + 1).padStart(2, "0");
    let hd = null; scenes.forEach((s) => { if (t >= s.start && s.d.hud) hd = s.d.hud; });
    if (hd && hud.dataset.h !== hd.join("|")) { hud.dataset.h = hd.join("|");
      hud.querySelector(".tl").innerHTML = `${hd[0]}<br><span>${hd[1]}</span>`; hud.querySelector(".br").innerHTML = `<span class="tc">00:00:00</span><br>${hd[2]}`; }
    const dark = !!(scenes[k] && (scenes[k].d.poster || (scenes[k].d.board && scenes[k].d.board.bg == null)));
    hud.classList.toggle("dark", dark); subsBox.classList.toggle("dark", dark);
    subsBox.classList.toggle("low", !!(scenes[k] && ((scenes[k].d.board && t < scenes[k].end - 0.8) || scenes[k].d.subs === "low")));
    subsBox.classList.toggle("high", !!(scenes[k] && scenes[k].d.poster));
    const f = Math.floor(t * 30) % 30, sec = Math.floor(t);
    hud.querySelector(".tc").textContent = `00:${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
  }

  // ------------------------------------------------------------- aspas de fala
  function buildQuoteMark(s) {
    const q = el("div", "qmark", s.layer, "“");
    s.updaters.push((t) => { const r = (t - s.start - 0.1) / 0.5; q.style.opacity = (clamp(r) * 0.9).toFixed(2); q.style.transform = `translateY(${((1 - eo(r)) * 60).toFixed(1)}px)`; });
  }
  function buildSpeakerTag(s) {
    const sp = s.d.speaker;
    buildLower(s, { at: s.d.w, name: sp.name, role: sp.role, x: 70, y: 1180 });
    buildQuoteMark(s);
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
      const v_ = Math.max(0, val(t));
      num.textContent = (fx.prefix || "") + (fx.dec ? (v_ / 10 ** fx.dec).toFixed(fx.dec).replace(".", ",") : fmt(v_, fx.thousands)) + (fx.suffix || "");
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
      const v = (fx.prefix || "") + String(val(t));
      c.innerHTML = (t >= t1 ? `<span>${v}</span>` : v) + (fx.label ? `<em>${fx.label}</em>` : "");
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
      const V = s.d.video; dots.forEach((d, i) => d.setAttribute("fill", i < lit ? (fx.count && i === lit - 1 ? (V ? "#ff3b2f" : "#d8261c") : (V ? "#fff" : "#141412")) : (V ? "rgba(255,255,255,.22)" : "rgba(20,20,18,.15)")));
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
    const t0 = T(fx.at), t1 = fx.until != null ? T(fx.until) - 0.05 : 1e9;
    ev(t0, "hit"); ev(t0, "slam"); ev(t0 + 0.05, "thunder");
    s.updaters.push((t) => {
      const q = (t - t0) / 0.18;
      st.style.opacity = q <= 0 || t >= t1 ? 0 : 1;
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
    const txt = "Senna Fanpage";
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

  // ------------------------------------------------------------- legenda (fixa, fora da câmera)
  const subsBox = el("div", "subs", stage);
  const SUBS = [];
  const STOPW = new Set("a o e é as os um uma de da do das dos em no na nos nas que com por para pra se ao à mais muito não seu sua ele ela eu já tão como mas".split(" "));
  {
    const em = new Set(); SCENES.forEach((d) => (d.em || (d.speaker && d.speaker.em) || []).forEach((i) => em.add(i)));
    const starts = new Set(SCENES.map((d) => d.w));
    const last = SCENES[SCENES.length - 1].end ? SCENES[SCENES.length - 1].w : words.length;
    let cur = [];
    const flush = () => { if (cur.length) SUBS.push(cur); cur = []; };
    for (let i = 0; i < last; i++) {
      if (starts.has(i)) flush();
      cur.push(i);
      const w = words[i].w, n = cur.map((j) => words[j].w).join(" ").length;
      // estilo "legenda dinâmica": 1 a 3 palavras por vez
      const stop = STOPW.has(w.toLowerCase().replace(/[^\p{L}]/gu, ""));
      if (/[.:;!?”,]$/.test(w) || ((cur.length >= 3 || n > 15) && !(stop && n < 22))) flush();
    }
    flush();
    const quoteW = new Set(); SCENES.forEach((d, k) => { if (d.speaker) { const e = SCENES[k + 1] ? SCENES[k + 1].w : words.length; for (let i = d.w; i < e; i++) quoteW.add(i); } });
    SUBS.forEach((c, k) => {
      const box = el("div", "chunk" + (quoteW.has(c[0]) ? " q" : ""), subsBox);
      const next = SUBS[k + 1];
      const t1 = next && T(next[0]) - TE(c[c.length - 1]) < 0.6 ? T(next[0]) - 0.05 : TE(c[c.length - 1]) + 0.35;
      // estilo editorial: começo pequeno em cima, final grande embaixo
      const clean = (i) => words[i].w.replace(/[“”"—–]/g, "").replace(/^-+$/, "");
      // palavras finas em cima, a principal grande e grossa embaixo ("como que / eu faço")
      const L = (i) => clean(i).length;
      const isStop = (i) => STOPW.has(clean(i).toLowerCase().replace(/[^\p{L}]/gu, ""));
      let nb = c.length === 1 ? 1 : (c.length === 3 && L(c[1]) + L(c[2]) <= 8 && !isStop(c[2]) ? 2 : 1);
      if (c.length > 1 && isStop(c[c.length - 1])) nb = c.length;   // nunca uma palavra fraca sozinha embaixo
      const emi = c.findIndex((i) => em.has(i));
      if (emi >= 0) nb = c.length - emi > 2 ? 1 : c.length - emi;
      const l1 = el("div", "l1", box), l2 = el("div", "l2", box);
      const big = c.slice(c.length - nb).map(clean).join(" ").length;
      l2.style.fontSize = Math.min(emi >= 0 ? 150 : 132, Math.round(1650 / Math.max(big, 4))) + "px";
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
        // cada palavra sobe de trás de uma linha invisível no instante em que é falada
        const q = clamp((t - w.s + 0.03) / 0.13);
        if (q === w.q) return; w.q = q;
        const k = eo(q);
        w.inn.style.transform = q < 1 ? `translateY(${((1 - k) * 105).toFixed(1)}%) scale(${(0.92 + 0.08 * k).toFixed(3)})` : "none";
      });
    });
  }

  // ------------------------------------------------------------- montagem
  // gancho escrito: já visível no quadro 0 (antes da voz)
  function buildHook(s, fx) {
    const h = el("div", "hook", s.layer, fx.lines.map((l) => `<div>${l}</div>`).join(""));
    Object.assign(h.style, { top: (fx.y ?? 230) + "px" });
    const t1 = fx.until != null ? T(fx.until) : s.end;
    s.updaters.push((t) => {
      const out = clamp((t - t1) / 0.2);
      h.style.display = out >= 1 ? "none" : "block";
      h.style.opacity = (1 - out).toFixed(3);
      h.style.transform = `translateX(-50%) scale(${(1 + 0.012 * t).toFixed(4)})`;
    });
  }
  // círculo vermelho desenhado à mão em volta do sujeito
  function buildCircle(s, fx) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "hand"); svg.setAttribute("viewBox", "0 0 1080 1920"); s.layer.appendChild(svg);
    const pts = []; for (let i = 0; i <= 64; i++) { const a = -2.2 + i / 64 * Math.PI * 2.15; const k = 1 + 0.06 * Math.sin(i * 0.9);
      pts.push([fx.x + Math.cos(a) * fx.rx * k, fx.y + Math.sin(a) * fx.ry * k]); }
    const path = document.createElementNS(NS, "path"); path.setAttribute("d", "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L"));
    path.setAttribute("fill", "none"); path.setAttribute("stroke", fx.color || "#ff2a1f"); path.setAttribute("stroke-width", fx.sw || 12);
    path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round"); svg.appendChild(path);
    let lab = null; if (fx.label) { lab = el("div", "handlab", s.layer, fx.label); Object.assign(lab.style, { left: fx.lx + "px", top: fx.ly + "px" }); }
    const len = 2 * Math.PI * Math.max(fx.rx, fx.ry) * 1.15;
    path.setAttribute("stroke-dasharray", len.toFixed(0));
    const t0 = fx.atT != null ? fx.atT : T(fx.at), t1 = fx.untilT != null ? fx.untilT : fx.until != null ? T(fx.until) : s.end;
    ev(t0, "draw");
    s.updaters.push((t) => {
      const q = eio((t - t0) / 0.45), on = t >= t0 && t < t1;
      svg.style.display = on ? "block" : "none"; if (lab) lab.style.display = on ? "block" : "none";
      path.setAttribute("stroke-dashoffset", (len * (1 - q)).toFixed(1));
      if (lab) { lab.style.opacity = clamp((t - t0 - 0.3) / 0.2).toFixed(2); }
    });
  }

  // quadrado de câmera seguindo o rosto (cantos vermelhos + moldura fina); keys: [{ atT|at, x, y }]
  function buildFacebox(s, fx) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "hand"); svg.setAttribute("viewBox", "0 0 1080 1920"); s.layer.appendChild(svg);
    const g = document.createElementNS(NS, "g"); svg.appendChild(g);
    const w = fx.w || 230, h = fx.h || 270, c = Math.min(w, h) * 0.24, col = fx.color || "#ff2a1f";
    const rect = document.createElementNS(NS, "rect"); Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, fill: "none", stroke: "rgba(255,255,255,.55)", "stroke-width": 2 }).forEach(([k, v]) => rect.setAttribute(k, v)); g.appendChild(rect);
    const d = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => `M${sx * w / 2} ${sy * h / 2 - sy * c} L${sx * w / 2} ${sy * h / 2} L${sx * w / 2 - sx * c} ${sy * h / 2}`).join(" ");
    const cor = document.createElementNS(NS, "path"); Object.entries({ d, fill: "none", stroke: col, "stroke-width": 9, "stroke-linecap": "square" }).forEach(([k, v]) => cor.setAttribute(k, v)); g.appendChild(cor);
    const keys = fx.keys.map((k) => ({ t: k.atT != null ? k.atT : T(k.at), x: k.x, y: k.y }));
    const t0 = fx.atT != null ? fx.atT : T(fx.at), t1 = fx.untilT != null ? fx.untilT : fx.until != null ? T(fx.until) : s.end;
    ev(t0, "draw");
    s.updaters.push((t) => {
      const on = t >= t0 && t < t1; svg.style.display = on ? "block" : "none"; if (!on) return;
      let a = keys[0], b = keys[keys.length - 1];
      for (let i = 0; i + 1 < keys.length; i++) if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; }
      const q = b.t > a.t ? eio(clamp((t - a.t) / (b.t - a.t))) : 0;
      const x = lerp(a.x, b.x, q), y = lerp(a.y, b.y, q), e = eo(clamp((t - t0) / 0.35)), out = clamp((t1 - t) / 0.2);
      g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${lerp(1.35, 1, e).toFixed(3)})`);
      svg.style.opacity = (e * out).toFixed(3);
    });
  }

  // recorte do piloto entrando sobre a filmagem (círculo vermelho, palavra gigante correndo atrás)
  function buildCutin(s, fx) {
    const P = PHOTOS[fx.photo] || { w: 1, h: 1, box: [0.3, 0.2, 0.7, 0.9] }, b = P.box || [0.3, 0.2, 0.7, 0.9];
    const t0 = fx.atT != null ? fx.atT : T(fx.at), t1 = fx.until != null ? T(fx.until) - 0.1 : s.end;
    const side = fx.side === "left" ? -1 : 1, cx = 540 + side * (fx.dx ?? 120), cy = fx.cy ?? 1050, r = fx.r ?? 330;
    const dim = el("div", "cdim", s.layer), circ = el("div", "pcirc cin", s.layer);
    Object.assign(circ.style, { width: 2 * r + "px", height: 2 * r + "px", left: cx - r + "px", top: cy - r + "px" });
    const word = fx.word ? el("div", "cword", s.layer, fx.word) : null;
    const H = fx.h ?? 1250, Wd = H * P.w / P.h, cxp = (b[0] + b[2]) / 2;
    const cut = el("img", "pcut cin", s.layer); cut.decoding = "sync";
    Object.assign(cut.style, { height: H + "px", width: Wd + "px", left: (cx - cxp * Wd) + "px", top: (fx.top ?? 1920 - H + 30) + "px",
      webkitMaskImage: `url(assets/fotos/hd/${fx.photo}_m.png)`, webkitMaskSize: "100% 100%" });
    setImg(cut, `assets/fotos/hd/${fx.photo}.jpg`);
    ev(t0 - 0.05, "whoosh"); ev(t0 + 0.35, "shine"); ev(t1, "swish");
    s.updaters.push((t) => {
      const on = t >= t0 - 0.05 && t < t1 + 0.45;
      [dim, circ, cut, word].forEach((e) => e && (e.style.display = on ? "block" : "none")); if (!on) return;
      const lt = t - t0, q = eo(clamp(lt / 0.55)), o = eio(clamp((t - t1) / 0.4));
      dim.style.opacity = (0.78 * q * (1 - o)).toFixed(3);
      circ.style.transform = `scale(${(lerp(0.1, 1, back(clamp(lt / 0.55))) * (1 - 0.9 * o) * (1 + 0.015 * lt)).toFixed(3)})`;
      cut.style.transform = `translateX(${(side * ((1 - q) * 520 + o * 900) - side * lt * 10).toFixed(1)}px) scale(${(1 + 0.012 * lt).toFixed(4)})`;
      cut.style.opacity = clamp(q * 1.6).toFixed(3);
      if (word) { word.style.opacity = (q * (1 - o) * 0.95).toFixed(3); word.style.transform = `translateX(${(-side * (lt * 95 + 180)).toFixed(1)}px)`; }
    });
  }
  // linhas de velocidade atravessando a tela (cenas de carro)
  function buildStreaks(s, fx) {
    const t0 = fx.atT != null ? fx.atT : T(fx.at ?? s.d.w), t1 = fx.until != null ? T(fx.until) : s.end;
    const box = el("div", "streaks", s.layer), N = fx.n || 16, L = [];
    for (let i = 0; i < N; i++) { const l = el("i", i % 5 === 2 ? "red" : "", box);
      const y = 140 + hash(i * 7 + s.k) * 1640, w = 160 + hash(i * 3 + 1) * 520;
      Object.assign(l.style, { top: y.toFixed(0) + "px", width: w.toFixed(0) + "px", height: (i % 5 === 2 ? 5 : 2 + Math.floor(hash(i) * 3)) + "px" }); L.push([l, w, hash(i * 11 + 5)]); }
    s.updaters.push((t) => {
      const on = t >= t0 && t < t1; box.style.display = on ? "block" : "none"; if (!on) return;
      const f = clamp((t - t0) / 0.3) * clamp((t1 - t) / 0.3);
      L.forEach(([l, w, h], i) => { const sp = 1700 + h * 2200, ph = ((t - t0) * sp + h * 2600) % (1080 + w + 600);
        l.style.transform = `translateX(${(1080 + 300 - ph).toFixed(1)}px)`; l.style.opacity = (f * (0.25 + 0.55 * h)).toFixed(3); });
    });
  }
  // fotos em cartões que voam e se empilham no centro (um por vitória)
  function buildCards(s, fx) {
    const t0 = fx.atT != null ? fx.atT : T(fx.at), t1 = fx.until != null ? T(fx.until) - 0.1 : s.end, gap = fx.gap ?? 0.32;
    const dim = el("div", "cdim", s.layer);
    const head = fx.head ? el("div", "cardhead", s.layer, fx.head) : null;
    const cards = fx.items.map((it, i) => {
      const c = el("div", "pcard", s.layer, `<img><b>${it.label || ""}</b>`); const im = c.querySelector("img"); im.decoding = "sync";
      setImg(im, `assets/fotos/hd/${it.photo}.jpg`); const P = PHOTOS[it.photo] || { box: null }, bx = P.box || [0.3, 0.2, 0.7, 0.8];
      im.style.objectPosition = `${(((bx[0] + bx[2]) / 2) * 100).toFixed(0)}% ${((bx[1] + (bx[3] - bx[1]) * 0.3) * 100).toFixed(0)}%`;
      const rot = (hash(i * 5 + 2) - 0.5) * 16, ox = (hash(i * 9 + 1) - 0.5) * 180, oy = (hash(i * 4 + 7) - 0.5) * 120;
      ev(t0 + i * gap, i % 2 ? "draw" : "swish"); return { c, rot, ox, oy, ta: t0 + i * gap, from: i % 2 ? 1 : -1 };
    });
    s.updaters.push((t) => {
      const on = t >= t0 - 0.05 && t < t1 + 0.4;
      [dim, head, ...cards.map((k) => k.c)].forEach((e) => e && (e.style.display = on ? "block" : "none")); if (!on) return;
      const o = eio(clamp((t - t1) / 0.35));
      dim.style.opacity = (0.72 * eo(clamp((t - t0) / 0.4)) * (1 - o)).toFixed(3);
      if (head) { head.style.opacity = (eo(clamp((t - t0) / 0.4)) * (1 - o)).toFixed(3); head.style.transform = `translateX(-50%) translateY(${((1 - eo(clamp((t - t0) / 0.5))) * 40).toFixed(1)}px)`; }
      cards.forEach((k, i) => { const q = eo(clamp((t - k.ta) / 0.45)), dr = (t - k.ta) * 6;
        k.c.style.opacity = clamp(q * 3).toFixed(3); k.c.style.zIndex = 20 + i;
        k.c.style.transform = `translate(${(k.ox + k.from * (1 - q) * 900).toFixed(1)}px, ${(k.oy + (1 - q) * 500 - o * 1500 + dr).toFixed(1)}px) rotate(${(k.rot + k.from * (1 - q) * 40).toFixed(2)}deg) scale(${lerp(1.25, 1, q).toFixed(3)})`; });
    });
  }
  // tela dividida na diagonal: antes x depois
  function buildSplit(s, fx) {
    const t0 = fx.atT != null ? fx.atT : T(fx.at), t1 = fx.until != null ? T(fx.until) - 0.1 : s.end;
    const box = el("div", "split", s.layer);
    const mk = (it, cls) => { const d = el("div", "sp " + cls, box, `<img><b>${it.label || ""}</b>`); const im = d.querySelector("img"); im.decoding = "sync";
      setImg(im, `assets/fotos/hd/${it.photo}.jpg`); const P = PHOTOS[it.photo] || { box: null }, bx = P.box || [0.3, 0.2, 0.7, 0.8];
      im.style.objectPosition = `${(((bx[0] + bx[2]) / 2) * 100).toFixed(0)}% ${((bx[1] + (bx[3] - bx[1]) * 0.25) * 100).toFixed(0)}%`; return d; };
    const A = mk(fx.a, "a"), B = mk(fx.b, "b");
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 1080 1920"); svg.setAttribute("class", "spline"); box.appendChild(svg);
    const ln = document.createElementNS(NS, "line"); Object.entries({ x1: 1180, y1: 700, x2: -100, y2: 1220, stroke: "#ff2a1f", "stroke-width": 14, "stroke-dasharray": 1400 }).forEach(([k, v]) => ln.setAttribute(k, v)); svg.appendChild(ln);
    ev(t0, "whoosh"); ev(t0 + 0.35, "whoosh"); ev(t0 + 0.6, "draw");
    s.updaters.push((t) => {
      const on = t >= t0 && t < t1 + 0.4; box.style.display = on ? "block" : "none"; if (!on) return;
      const qa = eo(clamp((t - t0) / 0.5)), qb = eo(clamp((t - t0 - 0.35) / 0.5)), ql = eio(clamp((t - t0 - 0.6) / 0.4)), o = eio(clamp((t - t1) / 0.35)), d = (t - t0) * 12;
      A.style.transform = `translateY(${(-(1 - qa) * 1100 - o * 1100 - d).toFixed(1)}px)`; B.style.transform = `translateY(${((1 - qb) * 1100 + o * 1100 + d).toFixed(1)}px)`;
      ln.setAttribute("stroke-dashoffset", (1400 * (1 - ql) + o * 1400).toFixed(1));
    });
  }

  // ------------------------------------------------------------- mural: câmera contínua passeando por fotos, vídeos e textos
  // d.board = { items: [{ id, type: photo|video|cut|text|label|line, at|atT, x, y, w, ... }], cam: [{ at|atT, x, y, z } | { at|atT, item, fill }] }
  function buildBoard(s) {
    const B = s.d.board, root = el("div", "bwrap" + (B.bg != null ? " dark" : ""), s.layer);
    let bgi = null; if (B.bg != null) { bgi = el("img", "bbg", root); bgi.decoding = "sync"; }
    const bd = el("div", "bd", root);
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "blines"); svg.setAttribute("viewBox", "0 0 4000 6000"); bd.appendChild(svg);
    const TT = (o, d = s.start) => o.atT != null ? o.atT : o.at != null ? T(o.at) - 0.08 : d;
    const items = {}, ups = [];
    B.items.forEach((it, i) => {
      const t0 = TT(it, s.start + 0.1 * i); let e, vimg = null;
      if (it.type === "photo" || it.type === "video") {
        e = el("div", "bcard", bd, `<img>${it.label ? `<b>${it.label}</b>` : ""}`); const im = e.querySelector("img"); im.decoding = "sync";
        const h = it.h || it.w * 9 / 16; Object.assign(im.style, { width: it.w + "px", height: h + "px" });
        if (it.type === "photo") { setImg(im, `assets/fotos/hd/${it.photo}.jpg`); const P = PHOTOS[it.photo] || {}, bx = P.box || [0.3, 0.2, 0.7, 0.8];
          im.style.objectPosition = `${(((bx[0] + bx[2]) / 2) * 100).toFixed(0)}% ${((bx[1] + (bx[3] - bx[1]) * 0.3) * 100).toFixed(0)}%`; }
        else vimg = im;
        if (it.gray) im.style.filter = "grayscale(1) contrast(1.1)";
        it._w = it.w; it._h = h; ev(t0, i % 2 ? "swish" : "draw");
      } else if (it.type === "cut") {
        e = el("div", "bcut", bd); const r = it.r || 360;
        const c = el("div", "pcirc", e); Object.assign(c.style, { width: 2 * r + "px", height: 2 * r + "px", left: -r + "px", top: -r * 1.1 + "px", zIndex: 0 });
        const P = PHOTOS[it.photo] || { w: 1, h: 1, box: [0.3, 0.2, 0.7, 0.9] }, b = P.box || [0.3, 0.2, 0.7, 0.9], H = it.h || 1200, Wd = H * P.w / P.h;
        const im = el("img", "pcut", e); im.decoding = "sync";
        Object.assign(im.style, { height: H + "px", width: Wd + "px", left: (-((b[0] + b[2]) / 2) * Wd) + "px", top: (-H * 0.62) + "px",
          webkitMaskImage: `url(assets/fotos/hd/${it.photo}_m.png)`, webkitMaskSize: "100% 100%" });
        setImg(im, `assets/fotos/hd/${it.photo}.jpg`); it._circ = c; ev(t0, "whoosh"); ev(t0 + 0.3, "shine");
      } else if (it.type === "text" || it.type === "label") {
        e = el("div", "btext " + it.type + " " + (it.style || ""), bd, it.text); e.style.fontSize = (it.size || (it.type === "label" ? 40 : 150)) + "px";
        ev(t0, it.type === "label" ? "impact_soft" : "swish");
      } else if (it.type === "line") {
        const pth = document.createElementNS(NS, "path"); const [x1, y1] = it.from, [x2, y2] = it.to, mx = (x1 + x2) / 2 + (it.bend || 0), my = (y1 + y2) / 2 - (it.bend || 0) * 0.4;
        pth.setAttribute("d", `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`); pth.setAttribute("fill", "none"); pth.setAttribute("stroke", it.color || "#e3261b");
        pth.setAttribute("stroke-width", it.sw || 9); pth.setAttribute("stroke-linecap", "round"); if (it.dash) pth.setAttribute("stroke-dasharray", "4 22");
        svg.appendChild(pth); const len = Math.hypot(x2 - x1, y2 - y1) * 1.15 + Math.abs(it.bend || 0);
        if (!it.dash) pth.setAttribute("stroke-dasharray", len.toFixed(0)); ev(t0, "draw");
        ups.push((t) => { const q = eio((t - t0) / 0.6); if (it.dash) pth.style.opacity = q; else pth.setAttribute("stroke-dashoffset", (len * (1 - q)).toFixed(1)); });
        return;
      }
      Object.assign(e.style, { left: it.x + "px", top: it.y + "px" }); e.style.zIndex = it.z || 2 + i;
      const rot = it.rot ?? (it.type === "photo" || it.type === "video" ? (hash(i * 3 + s.k) - 0.5) * 6 : 0);
      items[it.id || "i" + i] = it;
      ups.push((t) => {
        const q = eo(clamp((t - t0) / 0.5));
        e.style.opacity = clamp(q * 1.8).toFixed(3);
        e.style.transform = `translate(-50%, -50%) translateY(${((1 - q) * 70).toFixed(1)}px) rotate(${(rot * (it.type === "video" && B.exit === it.id ? 1 - clamp((t - (s.end - 0.8)) / 0.6) : 1)).toFixed(2)}deg) scale(${lerp(0.9, 1, q).toFixed(3)})`;
        if (it._circ) it._circ.style.transform = `scale(${lerp(0.1, 1, back(clamp((t - t0) / 0.55))).toFixed(3)})`;
        if (vimg) { const key = fkey(it.src + Math.max(0, t - t0) * (it.speed || 1), { mode: "w", cx: 0.5 }); NEED.add(key); setImg(vimg, `assets/frames/f_${key}.jpg`); }
      });
    });
    // câmera: vai de um ponto a outro (0,7 s, suave) e anda devagar entre eles
    const keys = B.cam.map((c) => { const k = Object.assign({}, c); k.t = TT(c); k.fy = 700; if (c.item) { const it = items[c.item]; k.x = it.x; k.y = it.y; k.z = (c.fill || 1750) / it._w; k.fy = 960; } return k; });
    const exitK = keys.find((k) => k.item);
    if (exitK) { exitK.t = Math.min(exitK.t, s.end - 0.75); B.exit = exitK.item; }
    s.boardCam = (t) => {
      let a = keys[0], b = null;
      for (let i = 0; i < keys.length; i++) { if (t >= keys[i].t) { a = keys[i]; b = keys[i + 1] || null; } }
      const prev = keys[keys.indexOf(a) - 1];
      const dur = a.item ? 0.75 : 0.85, q = prev ? eio((t - a.t) / dur) : 1;
      const from = prev || a;
      let x = lerp(from.x, a.x, q), y = lerp(from.y, a.y, q), z = lerp(from.z, a.z, q), fy = lerp(from.fy, a.fy, q);
      if (!a.item) { const dr = Math.max(0, t - a.t - dur); z *= 1 + 0.012 * dr; x += Math.sin(t * 0.4 + s.k) * 8; }
      return { x, y, z, fy };
    };
    s.updaters.push((t) => {
      const c = s.boardCam(t);
      if (bgi) { const key = fkey(B.bg + Math.max(0, t - s.start) * (B.bgSpeed || 0.7), { mode: "w", cx: 0.5 }); NEED.add(key); setImg(bgi, `assets/frames/f_${key}.jpg`);
        bgi.style.transform = `translate(${(-(c.x - 2000) * 0.05).toFixed(1)}px, ${(-(c.y - 3000) * 0.02).toFixed(1)}px) scale(${(1.25 + 0.04 * c.z).toFixed(4)})`; }
      bd.style.transform = `translate(${(540 - c.x * c.z).toFixed(2)}px, ${(c.fy - c.y * c.z).toFixed(2)}px) scale(${c.z.toFixed(5)})`;
      ups.forEach((u) => u(t));
    });
  }
  const BUILD = { cutin: buildCutin, streaks: buildStreaks, cards: buildCards, split: buildSplit, hook: buildHook, circle: buildCircle, facebox: buildFacebox, reticle: buildReticle, chip: buildChip, counter: buildCounter, year: buildYear, ring: buildRing, stamp: buildStamp,
                  lower: buildLower, track: buildTrack, map: buildMap };
  scenes.forEach((s) => {
    const en = s.d.enter;
    if (en && en.type === "portal") s.ring = el("div", "pring", s.layer);
    if (en && en.type === "band") { s.band = el("div", "band", stage); }
    if (en && en.type === "reflex") { s.gloss = el("div", "gloss", s.layer);
      Object.assign(s.gloss.style, { left: en.x - en.w / 2 + "px", top: en.y - en.h / 2 + "px", width: en.w + "px", height: en.h + "px", borderRadius: (en.r || 60) + "px" }); }
    if (s.d.end) return buildEnd(s);
    if (s.d.video) { s.layer.classList.add("vid"); buildFull(s); }
    if (s.d.poster) { s.layer.classList.add("poster"); buildPoster(s); }
    if (s.d.board) { s.layer.classList.add("board"); buildBoard(s); }
    if (s.d.speaker) buildSpeakerTag(s);
    buildTitles(s);
    (s.d.fx || []).forEach((fx) => BUILD[fx.type](s, fx));
  });
  events.sort((a, b) => a.t - b.t);

  // câmera: zoom lento contínuo + deriva; whip pan na troca de cena
  function camera(s, t) {
    const p = (t - s.start) / Math.max(0.5, s.end - s.start);
    let x = Math.sin(s.k * 1.7 + t * 0.35) * 6, y = Math.cos(s.k * 2.3 + t * 0.3) * 5;
    let sc = 1 + 0.03 * p, blur = 0, rot = 0;
    s.punch.forEach((tp) => { if (t > tp) sc += 0.012 * Math.exp(-(t - tp) / 0.3) * clamp((t - tp) / 0.08); });
    const dir = s.k % 2 ? 1 : -1;
    const nx = scenes[s.k + 1];
    if (nx && nx.d.enter) { const en = nx.d.enter, pre = en.type === "reflex" ? 0.6 : 0.15;
      if (en.type !== "band" && en.type !== "cont") { const a = eio((t - (nx.start - pre)) / (pre + 0.4)); sc *= 1 + (en.type === "reflex" ? 0.9 : 1.6) * a * a; } }
    else if (t > s.end - WHIP) { const q = eio((t - (s.end - WHIP)) / (2 * WHIP)); x += -dir * 700 * q; blur = 22 * q; }
    if (t < s.start + WHIP && s.k > 0 && !s.d.enter) { const q = eio(((s.start + WHIP) - t) / (2 * WHIP)); x += dir * 700 * q; blur = 22 * q; }
    return { x, y, sc, blur, rot };
  }

  let ready = false;
  window.renderAt = async (t) => {
    if (!ready) { await Promise.all(['100px Anton', '500 100px InterV', '900 100px InterV', '500 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f))); await document.fonts.ready; ready = true; }
    pending.length = 0;
    let bgx = 0;
    scenes.forEach((s) => {
      const pre = s.d.enter ? (s.d.enter.type === "reflex" ? 0.62 : s.d.enter.type === "band" ? 0.24 : s.d.enter.type === "cont" ? 0 : 0.16) : WHIP;
      const post = s.next && s.next.enter ? 0.5 : WHIP;
      const vis = t >= s.start - pre && t < s.end + post;
      if (!vis) { if (s.shown) { s.layer.style.display = "none"; s.shown = false; } return; }
      if (!s.shown) { s.layer.style.display = "block"; s.shown = true; }
      const c = camera(s, t);
      if (t >= s.start && t < s.end) bgx = c.x * 0.35;
      const nx = scenes[s.k + 1];

      let mirror = "";
      const en = s.d.enter;
      if (en) {
        if (en.type === "cont") { s.layer.style.clipPath = "none"; }
        else if (en.type === "band") {
          const q = eio((t - (s.start - 0.22)) / 0.5), X = lerp(-500, 1580, q);
          s.layer.style.clipPath = q >= 1 ? "none" : `polygon(0 0, ${(X + 260).toFixed(1)}px 0, ${(X - 260).toFixed(1)}px 1920px, 0 1920px)`;
          if (s.band) { s.band.style.display = q > 0 && q < 1 ? "block" : "none"; s.band.style.left = (X - 300).toFixed(1) + "px"; }
        } else if (en.type === "portal") {
          const q = eio((t - (s.start - 0.12)) / 0.55), r = q * 2300;
          s.layer.style.clipPath = q >= 1 ? "none" : `circle(${r.toFixed(1)}px at ${en.x}px ${en.y}px)`;
          if (s.ring) { s.ring.style.opacity = q > 0 && q < 1 ? (1 - q).toFixed(3) : 0; Object.assign(s.ring.style, { left: en.x - r + "px", top: en.y - r + "px", width: 2 * r + "px", height: 2 * r + "px" }); }
        } else {
          const w = en.w, h = en.h, bx = en.x - w / 2, by = en.y - h / 2;
          if (t < s.start) {             // fase 1: a cena nova aparece refletida (espelhada) dentro do retrovisor/visor
            const a = eo((t - (s.start - 0.6)) / 0.25);
            s.layer.style.clipPath = `inset(${by}px ${1080 - bx - w}px ${1920 - by - h}px ${bx}px round ${en.r || 60}px)`;
            s.layer.style.opacity = a.toFixed(3); mirror = " scaleX(-1)";
            if (s.gloss) { s.gloss.style.opacity = 1; s.gloss.style.backgroundPosition = `${(-120 + 260 * clamp((t - s.start + 0.6) / 0.6)).toFixed(1)}% 0`; }
          } else {                       // fase 2: o reflexo cresce até a tela cheia
            const q = eio((t - s.start) / 0.38);
            const L = lerp(bx, 0, q), T_ = lerp(by, 0, q), R = lerp(1080 - bx - w, 0, q), B = lerp(1920 - by - h, 0, q);
            s.layer.style.clipPath = q >= 1 ? "none" : `inset(${T_.toFixed(1)}px ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round ${((en.r || 60) * (1 - q)).toFixed(1)}px)`;
            s.layer.style.opacity = 1; if (s.gloss) s.gloss.style.opacity = (1 - q).toFixed(3);
          }
        }
      }
      s.layer.style.transformOrigin = nx && nx.d.enter && t > nx.start - 0.7 ? `${nx.d.enter.x ?? 540}px ${nx.d.enter.y ?? 960}px` : en ? `${en.x ?? 540}px ${en.y ?? 960}px` : "540px 960px";
      s.layer.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) scale(${c.sc.toFixed(4)}) rotate(${c.rot.toFixed(3)}deg)${mirror}`;
      s.layer.style.filter = c.blur > 0.3 ? `blur(${c.blur.toFixed(1)}px)` : "none";
      s.updaters.forEach((u) => u(t));
    });
    renderSubs(t); renderHud(t);
    const gz = 1 + 0.04 * Math.sin(t * 0.13);
    grid.style.transform = `translate(${(bgx - t * 9).toFixed(1)}px, ${(-t * 14 % 180).toFixed(1)}px) scale(${gz.toFixed(4)})`;
    await Promise.all(pending);
  };
  window.getEvents = () => events;
  window.getNeeds = () => [...NEED];
  window.getBokeh = () => BOKEH;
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
