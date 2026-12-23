import {
  Component,
  ViewEncapsulation,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
const LOGOS = [
  ['Amazon', '91e831bcae077668abefdd6ef1382d15', 28],
  ['Google', '2f44061740b360fe3e05beda47f7b243', 29],
  ['Swiggy', 'e0209007bd6fb0d261a01eebab5d03b4', 28],
  ['Zomato', 'b89f20aec2c31d76f28c93728e9a6380', 24],
  ['Zepto', 'd1d92702a245b493e6e9a334d3233964', 29],
  ['Microsoft', '74cd1d0c3f537de166cb5301eb95e2d4', 25],
  ['Flipkart', '32708c4416058c578867785da9306fa1', 27],
  ['Deloitte', '548c58dcb1ddc740252633a0b3fbc965', 23],
  ['TCS', '69de0d9e898e677eebe7ae7b63f736d7', 36],
  ['Meta', 'e6e3de155064607ba214070fd9da2786', 24],
  ['Infosys', '50c7f2dc87b7d852d1d99d16c02bb067', 31],
  ['Uber', '09a643ee2a704af09ddd9640e13c4a45', 28],
  ['Nykaa', '437681bea41194c1bb6f92e4282a59f0', 28],
  ['PwC', 'e9903164f1fa228c99436826a162f8e0', 32],
  ['McKinsey', '8caff204224aa15209743ffd29d61036', 19],
  ['JPMorgan Chase', 'c9f41cb023485a52d6e2903d5240def1', 21],
  ['HCLTech', '4e6d6dc5079974bf4b563142b7521934', 24],
  ['IBM', '8f168c24569daad4060bd5c50d1cace0', 28],
] as const;

@Component({
  selector: 'site-hero',
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class HeroComponent {
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly destroyRef = inject(DestroyRef);
  private readonly reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  readonly live = signal(!this.reducedMotion && window.innerHeight <= 1800);
  readonly stickyTop = signal<number | null>(null);
  readonly pinnedHeight = signal<number | null>(null);
  readonly logos = LOGOS.concat(LOGOS).map(([n, image, height]) => ({
    n,
    src: 'assets/img/' + image + '.png',
    height,
  }));

  constructor() {
    afterNextRender(() => {
      if (this.reducedMotion) return;

      const hero = this.hero().nativeElement;
      const wrapper = hero.closest<HTMLElement>('.hero-pin')!;
      let progress = 0;
      let previousScroll = -wrapper.getBoundingClientRect().top;
      let last = performance.now();
      const start = last + 500;
      let frame = 0;

      const measure = () => {
        if (!this.live()) return;
        this.pinnedHeight.set(hero.offsetHeight + 1000);
        this.stickyTop.set(Math.min(0, window.innerHeight - hero.offsetHeight));
        const bounds = wrapper.getBoundingClientRect();
        const offset = -bounds.top;
        const delta = offset - previousScroll;
        previousScroll = offset;
        if (
          delta > 0 &&
          offset > 0 &&
          offset < bounds.height - window.innerHeight &&
          progress < 0.86
        ) {
          progress = Math.min(0.86, progress + (delta * 0.86) / 800);
        }
      };
      const tick = (now: number) => {
        const elapsed = Math.min(64, now - last);
        last = now;
        const bounds = wrapper.getBoundingClientRect();
        if (
          now > start &&
          bounds.bottom >= 0 &&
          bounds.top < window.innerHeight
        ) {
          progress = (progress + elapsed / 13000) % 1;
        }
        hero.style.setProperty('--lt', progress.toFixed(3));
        frame = requestAnimationFrame(tick);
      };

      measure();
      frame = requestAnimationFrame(tick);
      window.addEventListener('scroll', measure, { passive: true });
      window.addEventListener('resize', measure);
      this.destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', measure);
        window.removeEventListener('resize', measure);
      });
    });
  }
}
