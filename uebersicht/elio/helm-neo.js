const defaultSrc = new URL('./helm-neo-frames.json', import.meta.url);

export class HelmNeo extends HTMLElement {
  #canvas; #ctx; #data; #atlas; #frame;
  #loadController; #ready = Promise.resolve(false);
  #raf = 0; #animation; #after = []; #callState = null;
  #lamp = 0; #fade; #ideaTimer = 0;
  #reduced = matchMedia('(prefers-reduced-motion: reduce)');

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const css = document.createElement('style');
    css.textContent = `
      :host{display:inline-block;width:var(--helm-neo-width,120px);vertical-align:middle}
      canvas{display:block;width:100%;height:auto;aspect-ratio:var(--hn-ar,0.9231);transform-origin:50% 95%}
      canvas[data-call-motion="listening"]{animation:hn-listen 2.7s ease-in-out infinite}
      canvas[data-call-motion="speaking"]{animation:hn-speak 1.65s ease-in-out infinite}
      @keyframes hn-listen{0%,100%{transform:none}38%{transform:rotate(-.65deg)}57%{transform:none}}
      @keyframes hn-speak{0%,100%{transform:none}23%{transform:translateY(-.45%) rotate(.9deg)}
        49%{transform:none}74%{transform:translateY(-.35%) rotate(-.8deg)}}
      @media(prefers-reduced-motion:reduce){canvas[data-call-motion]{animation:none!important}}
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
  }

  disconnectedCallback() {
    this.#loadController?.abort();
    clearTimeout(this.#ideaTimer);
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
    this.#animation = this.#fade = this.#callState = null;
    delete this.#canvas.dataset.callMotion;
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
    const rs = Math.min(3, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    this.rScale = rs;
    this.#canvas.width = data.cell.width * rs;
    this.#canvas.height = data.cell.height * rs;
    this.#ctx.imageSmoothingEnabled = true;
    try { this.#ctx.imageSmoothingQuality = 'high'; } catch (e) {}
    this.play('idle');
    this.dispatchEvent(new Event('petready'));
    return true;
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
    if (!next) {
      delete this.#canvas.dataset.callMotion;
      return this.#start('idle', true);
    }
    // One fixed call pose. Earpieces cannot move independently of the face.
    this.#animation = null;
    this.#frame = this.#data.animations['call-' + next].frames[0];
    this.#canvas.dataset.callMotion = next;
    this.#draw();
    return true;
  }

  look(angleDeg) {
    if (!this.#data || this.#callState || !Number.isFinite(angleDeg)) return false;
    const i = ((Math.round(angleDeg / 22.5) % 16) + 16) % 16;
    this.#after = [];
    this.#animation = null;
    this.#frame = this.#data.lookDirections[i];
    this.#draw();
    return true;
  }

  setLamp(on, { durationMs = 180 } = {}) {
    clearTimeout(this.#ideaTimer);
    const to = on ? 1 : 0;
    const duration = Math.min(3000, Math.max(0, Number(durationMs) || 0));
    if (duration && this.#data && !this.#reduced.matches && this.#lamp !== to) {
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
    const reduced = this.#reduced.matches;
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
      } else if (!a.reduced) {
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
    const rs = this.rScale || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    ctx.setTransform(rs, 0, 0, rs, 0, 0);
    ctx.drawImage(this.#atlas, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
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
