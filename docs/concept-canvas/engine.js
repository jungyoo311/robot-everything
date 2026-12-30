// Concept Canvas engine — extracted & generalized from bohanliu.com's
// research-interest animation system. MIT License.
//
// An "animation module" is any object with:
//   { title: string, draw(ctx, W, H, t, state) }
// The engine renders it on a DPR-scaled canvas, theme-aware,
// inside an expandable panel under a tag row.
(function () {
  const ConceptCanvas = {
    registry: {},

    register(key, mod) { this.registry[key] = mod; },

    // Attach to a DOM structure:
    //   <div class="cc-tags"> <span data-cc="key">Label</span> ... </div>
    //   <div class="cc-panel"><div class="cc-title"></div><canvas></canvas></div>
    // Theme: reads document.documentElement.dataset.theme ('light'|'dark');
    // modules pick colors via theme() helper. Dispatches 'conceptcanvas:theme' on change.
    attach({ tagsSelector = '.cc-tags [data-cc]', panelSelector = '#cc-panel', canvasHeight = 190 } = {}) {
      const panel = document.querySelector(panelSelector);
      if (!panel) return console.warn('ConceptCanvas: no panel', panelSelector);
      const title = panel.querySelector('.cc-title') || panel;
      const canvas = panel.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      let active = null, raf = null, dpr = 1, W = 0, H = canvasHeight;

      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 3);
        W = Math.max(240, Math.round(canvas.getBoundingClientRect().width) || panel.clientWidth - 22);
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const frame = (now) => {
        if (!active || !this.registry[active]) return;
        const t = now / 1000;
        ctx.clearRect(0, 0, W, H);
        try { this.registry[active].draw(ctx, W, H, t, panel._state || (panel._state = {})); }
        catch (e) { /* never kill the loop */ }
        if (!reduced) raf = requestAnimationFrame(frame);
      };
      const open = () => {
        panel.classList.add('open');
        requestAnimationFrame(() => {
          size();
          const target = panel.scrollHeight;
          panel.style.height = target + 'px';
          cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
          panel.addEventListener('transitionend', function te(e) {
            if (e.propertyName === 'height' && panel.classList.contains('open')) panel.style.height = 'auto';
            panel.removeEventListener('transitionend', te);
          });
        });
      };
      const close = () => {
        panel.style.height = panel.scrollHeight + 'px';
        requestAnimationFrame(() => { panel.style.height = '0px'; panel.classList.remove('open'); });
        cancelAnimationFrame(raf); active = null;
      };

      document.querySelectorAll(tagsSelector).forEach(tag => {
        const key = tag.dataset.cc;
        if (!this.registry[key]) return;
        tag.setAttribute('role', 'button'); tag.setAttribute('tabindex', '0');
        const activate = () => {
          const was = tag.classList.contains('active');
          document.querySelectorAll(tagsSelector).forEach(x => x.classList.remove('active'));
          if (was) return close();
          tag.classList.add('active');
          active = key; panel._state = {};
          title.textContent = this.registry[key].title || key;
          open();
        };
        tag.addEventListener('click', activate);
        tag.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
      });
      addEventListener('resize', () => { if (active) { panel.style.height = 'auto'; size(); } });
      document.addEventListener('conceptcanvas:theme', () => { if (active) size(); });
    }
  };

  // ---- shared drawing helpers passed to modules via global CCHelpers ----
  const CCHelpers = {
    theme() { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; },
    pal(light, dark) { return this.theme() === 'dark' ? dark : light; },
    lerp(a, b, t) { return a + (b - a) * t; },
    easing(t) { return CCHelpers.easing.inOutQuad(t); },
    // named easings as properties of easing() — prompt-documented API
    // (assigned after object literal below)
    bg(c, W, H, col) { c.fillStyle = col; c.fillRect(0, 0, W, H); },
    em(c, e, x, y, s) { c.font = s + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y); },
    tx(c, t, x, y, col, size = 14, align = 'center', weight = '') { c.font = weight + ' ' + size + 'px system-ui,sans-serif'; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y); },
    txt(c, str, x, y, size = 14, align = 'center', col, weight = '') {
      // prompt-documented signature (c, str, x, y, size, align) — ink defaults to theme
      if (col === undefined || col === null) col = this.theme() === 'dark' ? '#e6edf3' : '#1a2027';
      c.font = weight + ' ' + size + 'px system-ui,sans-serif';
      c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(str, x, y);
    },
    dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); },
    ring(c, x, y, r, col, w = 2) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = col; c.lineWidth = w; c.stroke(); },
    ln(c, x1, y1, x2, y2, col, w = 1.5) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); },
    arrow(c, x1, y1, x2, y2, col, w = 1.5) {
      this.ln(c, x1, y1, x2 - 8, y2, col, w);
      const a = Math.atan2(y2 - y1, x2 - x1);
      c.beginPath(); c.moveTo(x2, y2);
      c.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4));
      c.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4));
      c.closePath(); c.fillStyle = col; c.fill();
    },
    flow(c, x1, y1, x2, y2, col, w, t) {
      this.ln(c, x1, y1, x2, y2, col, w);
      for (let i = 0; i < 3; i++) {
        const p = (t * .45 + i / 3) % 1;
        this.dot(c, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, w + 1, col);
      }
    },
    rr(c, x, y, w, h, r) {
      c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    },
    chip(c, x, y, txt, fg, bd, fs = 14) {
      c.font = 'bold ' + fs + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = c.measureText(txt).width + 22;
      c.fillStyle = 'rgba(255,255,255,0.06)'; c.strokeStyle = bd; c.lineWidth = 1;
      this.rr(c, x - w / 2, y - 15, w, 30, 8); c.fill(); c.stroke();
      c.fillStyle = fg; c.fillText(txt, x, y + .5);
    },
    box(c, x, y, w, h, bd) { c.fillStyle = 'rgba(127,127,127,0.05)'; c.strokeStyle = bd; c.lineWidth = 1.5; this.rr(c, x, y, w, h, 9); c.fill(); c.stroke(); }
  };

  // named easing table — prompt-documented API (easing.inOutQuad, outBack, ...)
  const clamp01 = t => Math.max(0, Math.min(1, t));
  CCHelpers.easing = Object.assign(
    t => CCHelpers.easing.inOutQuad(clamp01(t)),
    {
      linear: t => t,
      inQuad: t => t * t,
      outQuad: t => t * (2 - t),
      inOutQuad: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
      inCubic: t => t * t * t,
      outCubic: t => 1 - Math.pow(1 - t, 3),
      inOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
      outBack: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
      inBack: t => { const c = 1.70158; return (c + 1) * t * t * t - c * t * t; },
      outElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1,
      outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
    }
  );
  // ease-prefixed aliases (models write easeOutCubic, easeInOutQuad, ...)
  for (const [long, short] of Object.entries({
    easeLinear: 'linear', easeInQuad: 'inQuad', easeOutQuad: 'outQuad', easeInOutQuad: 'inOutQuad',
    easeInCubic: 'inCubic', easeOutCubic: 'outCubic', easeInOutCubic: 'inOutCubic',
    easeInSine: 'inSine', easeOutSine: 'outSine', easeInOutSine: 'inOutSine',
    easeInQuart: 'inQuart', easeOutQuart: 'outQuart', easeInOutQuart: 'inOutQuart',
    easeInExpo: 'inExpo', easeOutExpo: 'outExpo', easeInOutExpo: 'inOutExpo',
    inSine: t => 1 - Math.cos(t * Math.PI / 2),
    outSine: t => Math.sin(t * Math.PI / 2),
    inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
    inQuart: t => t * t * t * t,
    outQuart: t => 1 - Math.pow(1 - t, 4),
    inOutQuart: t => t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
    inExpo: t => t === 0 ? 0 : Math.pow(2, 10 * t - 10),
    outExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    inOutExpo: t => t === 0 ? 0 : t === 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  })) CCHelpers.easing[long] = CCHelpers.easing[short];
  // short bare aliases
  CCHelpers.easing.in = CCHelpers.easing.inQuad;
  CCHelpers.easing.out = CCHelpers.easing.outCubic;
  CCHelpers.easing.inOut = CCHelpers.easing.inOutCubic;
  CCHelpers.easing.ease = CCHelpers.easing.inOutQuad;
  CCHelpers.easing.easeIn = CCHelpers.easing.inQuad;
  CCHelpers.easing.easeOut = CCHelpers.easing.outCubic;
  CCHelpers.easing.easeInOut = CCHelpers.easing.inOutCubic;
  CCHelpers.easing.easeInOutQuad = CCHelpers.easing.inOutQuad;
  // catch-all: unknown easing names resolve to a smooth default instead of crashing
  // (models invent easing.easeInOutQuadFast, E.easeInBounceSoft, ... — never crash the draw loop)
  CCHelpers.easing = new Proxy(CCHelpers.easing, {
    get(target, prop) {
      if (typeof prop === 'string' && !(prop in target) &&
          !/^(length|name|then|constructor|prototype)$/i.test(prop)) {
        return target.inOutQuad;
      }
      return target[prop];
    }
  });

  // ---- autowire: declarative embeds --------------------------------
  // Usage anywhere on a page:
  //   <div data-concept="gradient-descent"></div>
  //   <script src="engine.js"></script> + the anim modules (or let autowire fetch them)
  // Optional attributes: data-canvas-src (base URL for anims/, default: same dir as engine)
  const ENGINE_SRC = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
  ConceptCanvas.autowire = function (opts) {
    opts = opts || {};
    const base = opts.anims || (ENGINE_SRC || 'engine.js').replace(/[^/]*$/, '') + 'anims/';
    const nodes = document.querySelectorAll('[data-concept]');
    nodes.forEach(node => {
      if (node.__cc) return; node.__cc = true;
      const key = node.getAttribute('data-concept');
      const cv = document.createElement('canvas');
      cv.style.width = '100%';
      cv.style.maxWidth = (node.getAttribute('data-max-w') || '600') + 'px';
      cv.style.display = 'block';
      cv.style.aspectRatio = '1 / 1';
      cv.style.borderRadius = (node.getAttribute('data-radius') || '10') + 'px';
      node.appendChild(cv);
      const load = () => {
        const mod = ConceptCanvas.registry[key];
        if (mod) return start(cv, key, mod);
        const sc = document.createElement('script');
        sc.src = base + key + '.js';
        sc.onload = () => { const m = ConceptCanvas.registry[key]; if (m) start(cv, key, m); };
        sc.onerror = () => { cv.textContent = 'concept "' + key + '" not found'; };
        document.head.appendChild(sc);
      };
      // lazy: only animate when visible
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => {
          if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); }
        }, { rootMargin: '100px' });
        io.observe(node);
      } else load();
    });
    function start(cv, key, mod) {
      const ctx = cv.getContext('2d');
      const LW = 600, LH = 600;
      const st = {};
      let t0 = null, errCount = 0, raf = null;
      const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      function frame(now) {
        if (t0 === null) t0 = now;
        const cssW = Math.max(1, cv.clientWidth), scale = cssW / LW;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const bw = Math.round(LW * scale * dpr);
        if (cv.width !== bw) { cv.width = bw; cv.height = bw; }
        ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
        try { mod.draw(ctx, LW, LH, (now - t0) / 1000, st); errCount = 0; }
        catch (e) { if (++errCount > 30) return; }
        raf = requestAnimationFrame(frame);
      }
      if (reduced) { mod.draw(ctx, LW, LH, 1, st); return; }
      raf = requestAnimationFrame(frame);
      // stop when scrolled away (battery kindness)
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => {
          es.forEach(e => {
            if (e.isIntersecting && raf === null) raf = requestAnimationFrame(frame);
            else if (!e.isIntersecting && raf !== null) { cancelAnimationFrame(raf); raf = null; }
          });
        }, { rootMargin: '50px' }).observe(cv);
      }
    }
  };
  // auto-run on DOM ready unless suppressed (data-autowire="off")
  if (typeof document !== 'undefined') {
    const go = () => { if (!document.documentElement.hasAttribute('data-autowire-off')) ConceptCanvas.autowire(); };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
  }

  window.ConceptCanvas = ConceptCanvas;
  window.CCH = CCHelpers;
})();
