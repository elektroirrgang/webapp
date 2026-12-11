const defaultSrc = new URL('./helm-neo-frames.json?v=3', import.meta.url);   /* ?v= bei neuem Atlas hochzählen */

export class HelmNeo extends HTMLElement {
  #canvas; #ctx; #data; #atlas; #frame;
  #loadController; #ready = Promise.resolve(false);
  #raf = 0; #animation; #after = []; #callState = null;
  #lamp = 0; #fade; #ideaTimer = 0;
  #reduced = matchMedia('(prefers-reduced-motion: reduce)');
  /* ruhig = System-Einstellung „Bewegung reduzieren“ ODER Elio-Einstellung „Bewegung reduzieren“ (html.elio-ruhig) */
  get #ruhig() { return this.#reduced.matches || document.documentElement.classList.contains('elio-ruhig'); }
  #onMotionPreference = () => {
    if (this.#callState) this.#start('call-' + this.#callState, true);
  };

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const css = document.createElement('style');
    css.textContent = `
      :host{display:inline-block;width:var(--helm-neo-width,120px);vertical-align:middle}
      canvas{display:block;width:100%;height:auto;aspect-ratio:var(--hn-ar,0.9231);transform-origin:50% 95%}
    `;
    this.#canvas = document.createElement('canvas');
    this.#canvas.setAttribute('aria-hidden', 'true');
    this.#ctx = this.#canvas.getContext('2d');
    root.append(css, this.#canvas);
  }

  get ready() { return this.#ready; }

  connectedCallback() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'img');
    if (!this.hasAttribute('aria-label')) this.setAttribute('aria-label', 'Helm-Neo');
    this.#loadController = new AbortController();
    const signal = this.#loadController.signal;
    this.#ready = this.#load(signal).catch(error => {
      if (!signal.aborted) this.dispatchEvent(new CustomEvent('peterror', { detail: error }));
      return false;
    });
    this.#reduced.addEventListener?.('change', this.#onMotionPreference);
  }

  disconnectedCallback() {
    this.#loadController?.abort();
    this.#reduced.removeEventListener?.('change', this.#onMotionPreference);
    clearTimeout(this.#ideaTimer);
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
    this.#animation = this.#fade = this.#callState = null;
    this.#after = [];
    this.#data = this.#atlas = this.#frame = null;
  }

  async #load(signal) {
    const src = this.getAttribute('src');
    const url = src ? new URL(src, this.baseURI) : defaultSrc;
    const response = await fetch(url, { signal });
    if (!response.ok) throw Error('Helm-Neo: Animationsdatei fehlt (' + response.status + ')');
    const data = await response.json();
    const atlas = new Image();
    atlas.src = new URL(data.image, response.url || url).href;
    await atlas.decode();
    if (signal.aborted) return false;
    if (!this.#ctx || atlas.naturalWidth !== data.size.width ||
        atlas.naturalHeight !== data.size.height) throw Error('Helm-Neo: Falsches Sprite-Sheet');
    this.#atlas = atlas;
    this.#data = data;
    try { this.style.setProperty('--hn-ar', (data.cell.width / data.cell.height).toFixed(4)); } catch (e) {}
    this.#groesse();
    if (!this.#ro && window.ResizeObserver) { this.#ro = new ResizeObserver(() => { if (this.#groesse()) this.#draw(); }); this.#ro.observe(this); }
    this.play('idle');
    this.dispatchEvent(new Event('petready'));
    return true;
  }

  /* Schärfe (10.12.2026): Leinwand genau in Anzeigegröße × Bildschirmdichte zeichnen und das Sprite-Sheet
     vorher in Halbschritten verkleinern – sonst verkleinert der Browser 384 px in einem Schritt auf ~40 px und es wird matschig.
     Attribut zoom="2.2" rendert schärfer, wenn die Figur per CSS-transform vergrößert wird. */
  #ro = null; #stufen = new Map(); #xf = null; #xfRaf = 0;
  #xfTick() { this.#xfRaf = 0; if (!this.#xf) return; this.#draw(); if (this.#xf && performance.now() - this.#xf.t0 < 120) this.#xfRaf = requestAnimationFrame(() => this.#xfTick()); else { this.#xf = null; this.#draw(); } }
  static get observedAttributes() { return ['zoom']; }
  attributeChangedCallback() { if (this.#data && this.#groesse()) this.#draw(); }
  #groesse() {
    const data = this.#data; if (!data) return false;
    const cssW = this.offsetWidth || parseFloat(getComputedStyle(this).width) || data.cell.width;
    const zoom = Math.max(1, parseFloat(this.getAttribute('zoom')) || 1);
    const s = Math.min(3, Math.max(0.05, cssW * zoom * (window.devicePixelRatio || 1) / data.cell.width));
    const w = Math.max(1, Math.round(data.cell.width * s)), h = Math.max(1, Math.round(data.cell.height * s));
    if (this.rScale === s && this.#canvas.width === w) return false;
    this.rScale = s; this.#canvas.width = w; this.#canvas.height = h;
    this.#ctx.imageSmoothingEnabled = true;
    try { this.#ctx.imageSmoothingQuality = 'high'; } catch (e) {}
    return true;
  }
  #quelle(s) {
    let k = 1; while (k / 2 >= s) k /= 2;
    if (k === 1) return { img: this.#atlas, k: 1 };
    let st = this.#stufen.get(k); if (st) return st;
    let cur = this.#atlas, ck = 1;
    while (ck > k) {
      const nk = ck / 2, c = document.createElement('canvas');
      c.width = Math.round(this.#data.size.width * nk); c.height = Math.round(this.#data.size.height * nk);
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; try { x.imageSmoothingQuality = 'high'; } catch (e) {}
      x.drawImage(cur, 0, 0, c.width, c.height); cur = c; ck = nk;
    }
    st = { img: cur, k }; this.#stufen.set(k, st); return st;
  }

  play(name, { loop } = {}) {
    this.#after = [];
    if (this.#callState) return false;
    return this.#start(name, loop);
  }

  setCallState(state) {
    if (!this.#data) return false;
    if (state !== 'off' && state !== 'listening' && state !== 'speaking') return false;
    const next = state === 'off' ? null : state;
    if (this.#callState === next) return true;
    this.#callState = next;
    this.#after = [];
    // Jeder Anrufmodus ist eine echte Loop-Animation (16 Frames); kein CSS-Transform darueberlegen.
    return this.#start(next ? 'call-' + next : 'idle', true);
  }

  look(angleDeg) {
    if (!this.#data || this.#callState || !Number.isFinite(angleDeg)) return false;
    const i = ((Math.round(angleDeg / 22.5) % 16) + 16) % 16;
    this.#after = [];
    this.#animation = null;
    const neu = this.#data.lookDirections[i];
    if (neu === this.#frame) return true;
    /* Blickwechsel weich überblenden (120 ms), damit die 16 Richtungen nicht ruckeln */
    const alt = this.#frame; this.#frame = neu;
    /* Überblenden wieder aus (Max 10.12.2026: Stirnlampe flackert dabei) */
    this.#draw();
    return true;
  }

  setLamp(on, { durationMs = 180 } = {}) {
    clearTimeout(this.#ideaTimer);
    const to = on ? 1 : 0;
    const duration = Math.min(3000, Math.max(0, Number(durationMs) || 0));
    if (duration && this.#data && !this.#ruhig && this.#lamp !== to) {
      this.#fade = { from: this.#lamp, to, start: performance.now(), duration };
      this.#schedule();
    } else {
      this.#fade = null;
      this.#lamp = to;
      this.#draw();
    }
  }

  idea({ holdMs = 1250 } = {}) {
    if (!this.#data) return false;
    this.setLamp(true, { durationMs: 120 });
    this.play('jumping', { loop: false });
    this.#ideaTimer = setTimeout(() => this.setLamp(false, { durationMs: 260 }),
      Math.min(15000, Math.max(120, Number(holdMs) || 1250)));
    return true;
  }

  celebrate() {
    if (!this.#data || this.#callState) return false;
    this.#after = ['waving'];
    return this.#start('jumping', false);
  }

  #start(name, loop) {
    const list = this.#data?.animations;
    if (!list || !Object.hasOwn(list, name)) return false;
    const { frames, loop: defaultLoop } = list[name];
    const reduced = this.#ruhig;
    const repeat = loop ?? defaultLoop;
    this.#frame = frames[reduced && !repeat ? Math.floor(frames.length / 2) : 0];
    this.#animation = reduced && repeat ? null : {
      name, frames, repeat, start: performance.now(), reduced,
      duration: frames.reduce((sum, frame) => sum + frame.durationMs, 0)
    };
    this.#draw();
    this.#schedule();
    return true;
  }

  #schedule() {
    if (!this.#raf && this.isConnected && (this.#animation || this.#fade)) {
      this.#raf = requestAnimationFrame(this.#tick);
    }
  }

  #tick = now => {
    this.#raf = 0;
    let dirty = false;
    if (this.#fade) {
      const f = this.#fade;
      const t = Math.max(0, Math.min(1, (now - f.start) / f.duration));
      this.#lamp = f.from + (f.to - f.from) * t;
      if (t === 1) this.#fade = null;
      dirty = true;
    }
    const a = this.#animation;
    if (a) {
      const elapsed = Math.max(0, now - a.start);
      if (!a.repeat && elapsed >= a.duration) {
        this.#animation = null;
        const next = this.#after.shift() ?? (a.name === 'idle' ? null : 'idle');
        if (next) this.#start(next);
        this.dispatchEvent(new CustomEvent('petanimationend', { detail: { name: a.name } }));
      } else if (!a.reduced && !this.#ruhig) {
        let t = elapsed % a.duration;
        const frame = a.frames.find(f => {
          if (t < f.durationMs) return true;
          t -= f.durationMs; return false;
        });
        if (frame && frame !== this.#frame) { this.#frame = frame; dirty = true; }
      }
    }
    if (dirty) this.#draw();
    this.#schedule();
  };

  #draw() {
    const f = this.#frame, ctx = this.#ctx;
    if (!f || !ctx || !this.#atlas) return;
    const rs = this.rScale || 1, q = this.#quelle(rs);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    ctx.setTransform(rs, 0, 0, rs, 0, 0);
    ctx.drawImage(q.img, f.x * q.k, f.y * q.k, f.w * q.k, f.h * q.k, 0, 0, f.w, f.h);
    const xf = this.#xf;
    if (xf && xf.alt && xf.alt !== f) { const p = Math.min(1, (performance.now() - xf.t0) / 120); if (p < 1) { const a = xf.alt; ctx.globalAlpha = 1 - p * p * (3 - 2 * p); ctx.drawImage(q.img, a.x * q.k, a.y * q.k, a.w * q.k, a.h * q.k, 0, 0, a.w, a.h); ctx.globalAlpha = 1; } }
    const lens = f.lampLens;
    if (!lens || this.#lamp >= 1) return;
    ctx.save();
    ctx.translate(lens.cx, lens.cy);
    ctx.scale(lens.rx, lens.ry);
    const shade = ctx.createRadialGradient(-0.15, -0.22, 0.04, 0, 0, 1);
    const d = 1 - this.#lamp;
    shade.addColorStop(0, 'rgba(55,49,43,' + 0.98 * d + ')');
    shade.addColorStop(0.82, 'rgba(29,25,22,' + 0.99 * d + ')');
    shade.addColorStop(1, 'rgba(29,25,22,0)');
    ctx.fillStyle = shade;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

if (!customElements.get('helm-neo')) customElements.define('helm-neo', HelmNeo);
