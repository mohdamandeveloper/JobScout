import {
  Component,
  ViewEncapsulation,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  output,
  viewChild,
} from '@angular/core';

interface RopePoint {
  x: number;
  y: number;
  px: number;
  py: number;
}
interface LetterBounds {
  l: number;
  r: number;
  t: number;
  b: number;
}

@Component({
  selector: 'site-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class FooterComponent {
  private readonly footer =
    viewChild.required<ElementRef<HTMLElement>>('footer');
  private readonly destroyRef = inject(DestroyRef);
  readonly goHome = output<MouseEvent>();

  private get footerElement(): HTMLElement {
    return this.footer().nativeElement;
  }
  private readonly canvas = document.createElement('canvas').getContext('2d');
  private readonly lastBounce = new WeakMap<HTMLElement, number>();
  private animationFrame = 0;
  private pointer?: { x: number; y: number };
  private readonly dragListener = (event: PointerEvent) =>
    this.dragMascot(event);
  private readonly releaseListener = () => this.releaseMascot();
  private readonly ft = {
    letters: [] as HTMLElement[],
    lo: [] as LetterBounds[],
    rects: [] as (LetterBounds & { el: HTMLElement })[],
    pts: [] as RopePoint[],
    pin: null! as HTMLElement,
    ara: null! as HTMLElement,
    sh: null! as HTMLElement,
    rope: null! as SVGPathElement,
    ap: null! as SVGGElement,
    sq: null! as SVGGElement,
    lp: null! as SVGGElement,
    bound: null as HTMLElement | null,
    hw: 0,
    hh: 0,
    L: 0,
    seg: 0,
    ax: 0,
    ay: 0,
    rot: 0,
    squash: 0,
    ox: 0,
    oy: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    t: 0,
    touched: 0,
    still: 0,
    dir: 1,
    drag: false,
  };

  constructor() {
    afterNextRender(() => {
      let active = true;
      let resizeTimeout = 0;
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const resize = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = window.setTimeout(() => this.initializeMascot(), 150);
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        this.pointer = { x: event.clientX, y: event.clientY };
        if (!this.animationFrame) this.paintMascot();
      };

      this.initializeMascot();
      void document.fonts.ready.then(() => {
        if (active) this.initializeMascot();
      });
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', move, { passive: true });
      const breeze = reduced
        ? 0
        : window.setInterval(() => {
            const state = this.ft;
            if (
              !state.pts.length ||
              state.drag ||
              this.animationFrame ||
              performance.now() - state.touched < 8000
            )
              return;
            const bounds = this.footerElement.getBoundingClientRect();
            if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
            const endpoint = state.pts[state.pts.length - 1];
            state.dir *= -1;
            endpoint.px -= state.dir * 3.4;
            this.startSimulation();
          }, 5200);

      this.destroyRef.onDestroy(() => {
        active = false;
        clearTimeout(resizeTimeout);
        clearInterval(breeze);
        cancelAnimationFrame(this.animationFrame);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', move);
        this.removeDragListeners();
      });
    });
  }

  private removeDragListeners(): void {
    window.removeEventListener('pointermove', this.dragListener);
    window.removeEventListener('pointerup', this.releaseListener);
    window.removeEventListener('pointercancel', this.releaseListener);
  }

  private geometry() {
    const f = this.footerElement,
      r = f.getBoundingClientRect();
    return { r: r, k: r.width / f.offsetWidth || 1 };
  }
  private localPoint(cx: number, cy: number, g: { r: DOMRect; k: number }) {
    return { x: (cx - g.r.left) / g.k, y: (cy - g.r.top) / g.k };
  }
  private letterBounds() {
    const g = this.geometry(),
      F = this.ft;
    return F.letters.map((el, i) => {
      const b = (el.querySelector('.ft-f') || el).getBoundingClientRect(),
        o = F.lo[i] || { l: 0, r: 0, t: 0, b: 0 };
      const x = (b.left - g.r.left) / g.k,
        y = (b.top - g.r.top) / g.k;
      return { l: x + o.l, r: x + o.r, t: y + o.t, b: y + o.b, el: el };
    });
  }
  private initializeMascot() {
    const f = this.footerElement;
    if (!f || !f.isConnected || !f.offsetWidth) return;
    const F = this.ft;
    const q = <T extends Element>(selector: string) =>
      f.querySelector<T>(selector)!;
    F.pin = q<HTMLElement>('.ft-pin');
    F.rope = q<SVGPathElement>('.ft-rope');
    F.ara = q<HTMLElement>('.ft-ara');
    F.ap = q<SVGGElement>('.ft-ap');
    F.sq = q<SVGGElement>('.ft-sq');
    F.lp = q<SVGGElement>('.ft-lp');
    F.sh = q<HTMLElement>('.ft-sh');
    F.letters = Array.from(f.querySelectorAll<HTMLElement>('.ft-l'));
    if (!F.pin || !F.ara || !F.rope || F.letters.length < 3) return;
    // where each glyph really starts and ends inside its text box
    const cv = this.canvas;
    if (!cv) return;
    F.lo = F.letters.map((el) => {
      const t = el.querySelector('.ft-f') || el,
        cs = getComputedStyle(t),
        fs = parseFloat(cs.fontSize) || 100;
      cv.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      const m = cv.measureText(t.textContent ?? ''),
        fa = m.fontBoundingBoxAscent || fs * 0.92;
      return {
        l: -(m.actualBoundingBoxLeft || 0),
        r: m.actualBoundingBoxRight || m.width,
        t: fa - m.actualBoundingBoxAscent,
        b: fa + (m.actualBoundingBoxDescent || 0),
      };
    });
    if (F.bound !== F.ara) {
      F.bound = F.ara;
      F.ara.addEventListener('pointerdown', (e) => this.beginDrag(e));
    }
    const g = this.geometry(),
      pb = F.pin.getBoundingClientRect();
    const a = this.localPoint(
      pb.left + pb.width / 2,
      pb.top + pb.height / 2,
      g,
    );
    F.hw = F.ara.offsetWidth / 2;
    F.hh = F.ara.offsetHeight / 2;
    F.rects = this.letterBounds();
    let under = F.rects[0]; // the letter right under the pin sets how long her string is
    for (const r of F.rects)
      if (
        Math.abs((r.l + r.r) / 2 - a.x) <
        Math.abs((under.l + under.r) / 2 - a.x)
      )
        under = r;
    const top = under.t;
    const N = 10,
      L = Math.max(90, top - 40 - F.hh - a.y);
    F.L = L;
    F.seg = L / (N - 1);
    F.ax = a.x;
    F.ay = a.y;
    if (!F.pts.length) {
      F.pts = [];
      for (let i = 0; i < N; i++)
        F.pts.push({
          x: a.x,
          y: a.y + i * F.seg,
          px: a.x,
          py: a.y + i * F.seg,
        });
      F.rot = 0;
      F.squash = 0;
    } else {
      F.pts[0].x = F.pts[0].px = a.x;
      F.pts[0].y = F.pts[0].py = a.y;
    }
    F.ara.classList.add('is-on');
    this.paintMascot();
    this.startSimulation();
  }
  private beginDrag(e: PointerEvent) {
    const F = this.ft;
    if (!F.pts.length) return;
    e.preventDefault();
    // follow the pointer on the window, so a fast flick off her body still counts
    window.addEventListener('pointermove', this.dragListener);
    window.addEventListener('pointerup', this.releaseListener);
    window.addEventListener('pointercancel', this.releaseListener);
    const p = this.localPoint(e.clientX, e.clientY, this.geometry()),
      E = F.pts[F.pts.length - 1];
    F.ox = E.x - p.x;
    F.oy = E.y - p.y;
    F.tx = E.x;
    F.ty = E.y;
    F.vx = 0;
    F.vy = 0;
    F.t = performance.now();
    F.touched = F.t;
    F.drag = true;
    F.ara.classList.add('is-grab');
    this.startSimulation();
  }
  private dragMascot(e: PointerEvent) {
    const F = this.ft;
    if (!F.drag) return;
    const p = this.localPoint(e.clientX, e.clientY, this.geometry()),
      now = performance.now(),
      dt = Math.max(4, now - F.t);
    const nx = p.x + F.ox,
      ny = p.y + F.oy;
    F.vx = F.vx * 0.4 + ((nx - F.tx) / dt) * 0.6;
    F.vy = F.vy * 0.4 + ((ny - F.ty) / dt) * 0.6;
    F.tx = nx;
    F.ty = ny;
    F.t = now;
  }
  private releaseMascot() {
    const F = this.ft;
    if (!F.drag) return;
    F.drag = false;
    F.touched = performance.now();
    this.removeDragListeners();
    F.ara.classList.remove('is-grab');
    const E = F.pts[F.pts.length - 1],
      stale = performance.now() - F.t > 90;
    let vx = stale ? 0 : F.vx * 16.7,
      vy = stale ? 0 : F.vy * 16.7;
    const sp = Math.hypot(vx, vy);
    if (sp > 46) {
      vx *= 46 / sp;
      vy *= 46 / sp;
    }
    E.px = E.x - vx;
    E.py = E.y - vy; // the throw
    this.startSimulation();
  }
  private startSimulation() {
    const F = this.ft;
    if (this.animationFrame || !F || !F.pts.length) return;
    F.still = 0;
    let last = performance.now(),
      acc = 0;
    const tick = (now: number) => {
      acc = Math.min(acc + now - last, 70);
      last = now;
      if (acc >= 16.6) F.rects = this.letterBounds();
      while (acc >= 16.6) {
        acc -= 16.6;
        this.simulateStep();
      }
      this.paintMascot();
      if (!F.drag && F.still > 45) {
        this.animationFrame = 0;
        return;
      } // at rest: sleep until touched
      this.animationFrame = requestAnimationFrame(tick);
    };
    this.animationFrame = requestAnimationFrame(tick);
  }
  private simulateStep() {
    const F = this.ft,
      P = F.pts,
      N = P.length,
      E = P[N - 1];
    for (let i = 1; i < N; i++) {
      if (i === N - 1 && F.drag) continue;
      const p = P[i],
        vx = (p.x - p.px) * 0.993,
        vy = (p.y - p.py) * 0.993;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + 0.75;
    }
    if (F.drag) {
      // held: she follows the finger, but the string never stretches
      let tx = F.tx,
        ty = F.ty;
      const dx = tx - F.ax,
        dy = ty - F.ay,
        d = Math.hypot(dx, dy);
      if (d > F.L) {
        tx = F.ax + (dx / d) * F.L;
        ty = F.ay + (dy / d) * F.L;
      }
      E.px = E.x;
      E.py = E.y;
      E.x = tx;
      E.y = ty;
    }
    for (let k = 0; k < 14; k++) {
      for (let i = 0; i < N - 1; i++) {
        if (i === N - 2 && !F.drag) continue; // her own bit of string is elastic, see below
        const a = P[i],
          b = P[i + 1];
        const wa = i === 0 ? 0 : 1,
          wb = i + 1 === N - 1 ? 0 : 1,
          w = wa + wb;
        if (!w) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy) || 0.001;
        if (d <= F.seg) continue; // a string goes slack, it never pushes
        const c = (d - F.seg) / d / w;
        a.x += dx * c * wa;
        a.y += dy * c * wa;
        b.x -= dx * c * wb;
        b.y -= dy * c * wb;
      }
    }
    if (!F.drag) {
      // bungee: a hard throw stretches the string so she can bounce on the letters, then it pulls her back up
      const a = P[N - 2],
        dx = E.x - a.x,
        dy = E.y - a.y,
        d = Math.hypot(dx, dy) || 0.001;
      if (d > F.seg) {
        const c = ((d - F.seg) * 0.16) / d;
        E.x -= dx * c * 0.8;
        E.y -= dy * c * 0.8;
        a.x += dx * c * 0.2;
        a.y += dy * c * 0.2;
        E.px += (E.x - E.px) * 0.012;
        E.py += (E.y - E.py) * 0.012; // a little give, so it settles
      }
      this.resolveCollisions(E);
    }
    F.still = Math.hypot(E.x - E.px, E.y - E.py) < 0.06 ? F.still + 1 : 0;
  }
  private resolveCollisions(E: RopePoint) {
    const F = this.ft,
      rr = ((F.hw + F.hh) / 2) * 0.85,
      W = this.footerElement.offsetWidth,
      H = this.footerElement.offsetHeight;
    let vx = E.x - E.px,
      vy = E.y - E.py;
    const bounce = (nx: number, ny: number, pen: number, el?: HTMLElement) => {
      E.x += nx * pen;
      E.y += ny * pen;
      const vn = vx * nx + vy * ny;
      if (vn >= 0) return;
      vx -= 1.5 * vn * nx;
      vy -= 1.5 * vn * ny; // half the speed comes back
      const tx = -ny,
        ty = nx,
        vt = vx * tx + vy * ty;
      vx -= vt * tx * 0.12;
      vy -= vt * ty * 0.12;
      if (-vn > 3) {
        F.squash = Math.min(1, -vn / 14);
        if (el) this.bounceLetter(el, -vn);
      }
    };
    const rw = F.hw * 0.95; // side walls: keep all of her on screen
    if (E.x < rw) bounce(1, 0, rw - E.x);
    if (E.x > W - rw) bounce(-1, 0, E.x - (W - rw));
    if (E.y < rr) bounce(0, 1, rr - E.y);
    if (E.y > H - rr) bounce(0, -1, E.y - (H - rr));
    for (const r of F.rects) {
      const cx = Math.max(r.l, Math.min(E.x, r.r)),
        cy = Math.max(r.t, Math.min(E.y, r.b));
      const dx = E.x - cx,
        dy = E.y - cy,
        d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) continue;
      if (d2 < 0.0001) {
        bounce(0, -1, E.y - r.t + rr, r.el);
        continue;
      }
      const d = Math.sqrt(d2);
      bounce(dx / d, dy / d, rr - d, r.el);
    }
    E.px = E.x - vx;
    E.py = E.y - vy;
  }
  private bounceLetter(el: HTMLElement, v: number) {
    const now = performance.now();
    if (now - (this.lastBounce.get(el) ?? -Infinity) < 260) return;
    this.lastBounce.set(el, now);
    const d = Math.min(16, 3 + v * 0.7);
    el.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(' + d + 'px)' },
        { transform: 'translateY(' + -d * 0.3 + 'px)' },
        { transform: 'translateY(0)' },
      ],
      { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' },
    );
  }
  private paintMascot() {
    const F = this.ft;
    if (!F.pts.length || !F.ara || !F.ara.isConnected) return;
    const P = F.pts,
      N = P.length,
      E = P[N - 1],
      B = P[N - 2];
    let d = 'M' + P[0].x.toFixed(1) + ' ' + P[0].y.toFixed(1);
    for (let i = 1; i < N - 1; i++) {
      d +=
        ' Q' +
        P[i].x.toFixed(1) +
        ' ' +
        P[i].y.toFixed(1) +
        ' ' +
        ((P[i].x + P[i + 1].x) / 2).toFixed(1) +
        ' ' +
        ((P[i].y + P[i + 1].y) / 2).toFixed(1);
    }
    F.rope.setAttribute('d', d + ' L' + E.x.toFixed(1) + ' ' + E.y.toFixed(1));
    const tgt = -Math.atan2(E.x - B.x, E.y - B.y) * 57.3;
    F.rot = (F.rot || 0) + (tgt - (F.rot || 0)) * 0.35;
    F.squash = (F.squash || 0) * 0.86;
    const g = F.drag ? 1.07 : 1,
      sx = g * (1 + F.squash * 0.2),
      sy = g * (1 - F.squash * 0.2);
    F.ara.style.transform =
      'translate(' +
      (E.x - F.hw).toFixed(1) +
      'px,' +
      (E.y - F.hh).toFixed(1) +
      'px) rotate(' +
      F.rot.toFixed(1) +
      'deg) scale(' +
      sx.toFixed(3) +
      ',' +
      sy.toFixed(3) +
      ')';
    // her eyes: where she is flying, else at the cursor, else down at the letters; squeezed shut while held
    const vx = E.x - E.px,
      vy = E.y - E.py,
      sp = Math.hypot(vx, vy);
    let ux = 0,
      uy = 0.7;
    if (sp > 2.5) {
      ux = vx / sp;
      uy = vy / sp;
    } else if (this.pointer && this.footerElement) {
      const m = this.localPoint(
          this.pointer.x,
          this.pointer.y,
          this.geometry(),
        ),
        dx = m.x - E.x,
        dy = m.y - E.y,
        dd = Math.hypot(dx, dy) || 1;
      ux = dx / dd;
      uy = dy / dd;
    }
    if (F.ap)
      F.ap.setAttribute(
        'transform',
        'translate(' + (ux * 3.2).toFixed(2) + ' ' + (uy * 3).toFixed(2) + ')',
      );
    if (F.sq) F.sq.style.transform = F.drag ? 'scaleY(.3)' : '';
    // the big eyes in the logo watch her
    const O = F.rects && F.rects[1];
    if (O && F.lp) {
      const lx = Math.max(
        -1,
        Math.min(1, (E.x - (O.l + (O.r - O.l) * 0.56)) / 380),
      );
      const ly = Math.max(
        -1,
        Math.min(1, (E.y - (O.t + (O.b - O.t) * 0.48)) / 160),
      );
      F.lp.setAttribute(
        'transform',
        'translate(' +
          (lx * 4.5).toFixed(2) +
          ' ' +
          (ly * 14.5).toFixed(2) +
          ')',
      );
    }
    // a soft shadow on the block under her, smaller and lighter the higher she is
    if (F.sh && F.rects) {
      let best: (typeof F.rects)[number] | null = null;
      for (const r of F.rects)
        if (E.x >= r.l && E.x <= r.r && r.t >= E.y && (!best || r.t < best.t))
          best = r;
      if (best) {
        const h = Math.max(0, best.t - E.y - F.hh),
          o = Math.max(0, 0.55 - h / 420),
          sc = Math.max(0.35, 1 - h / 360);
        F.sh.style.opacity = o.toFixed(2);
        F.sh.style.transform =
          'translate(' +
          (E.x - F.hw).toFixed(1) +
          'px,' +
          (best.t - 8).toFixed(1) +
          'px) scale(' +
          sc.toFixed(2) +
          ')';
      } else F.sh.style.opacity = '0';
    }
  }
}
