import {
  Component,
  ViewEncapsulation,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

const STEP_ENDS = [0.434, 0.682, 0.93];
const MESSAGE_TIMES = [
  0, 0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.496, 0.558, 0.62,
  0.682, 0.744, 0.806, 0.868,
];
const BOT_MESSAGES = [1, 4, 7, 8, 11, 12, 15];
const STEPS = [
  [
    'Say hi. Set up once.',
    'Job or internship, roles, work mode. Resume optional.',
    'Say hi. Set up once.',
  ],
  [
    'Get jobs that actually fit.',
    'Each match shows the credit cost before you open it.',
    'Get jobs that fit you.',
  ],
  [
    'Like one? Open it and apply.',
    'See why it fits. Apply Now opens the company’s own page.',
    'Open it, then apply.',
  ],
];

@Component({
  selector: 'site-how-it-works',
  templateUrl: './how-it-works.component.html',
  styleUrl: './how-it-works.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class HowItWorksComponent {
  private readonly section =
    viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly destroyRef = inject(DestroyRef);
  private readonly reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  readonly live = signal(!this.reducedMotion && window.innerHeight <= 1800);
  readonly zoom = signal<number | null>(null);

  private readonly progress = signal(this.reducedMotion ? 1 : 0);
  readonly tracker = computed(() => {
    const progress = this.progress();
    const step =
      progress >= STEP_ENDS[1] ? 2 : progress >= STEP_ENDS[0] ? 1 : 0;
    const done = progress >= STEP_ENDS[2];
    const start = step === 0 ? 0 : STEP_ENDS[step - 1];
    const fraction = Math.min(
      1,
      (progress - start) / (STEP_ENDS[step] - start),
    );

    return {
      step,
      done,
      fill: done ? 100 : Math.min(100, (step + fraction) * 50),
      label: done ? 'Done' : 'Step ' + (step + 1) + ' of 3',
      title: done ? 'You apply on Swiggy’s own page.' : STEPS[step][2],
    };
  });
  readonly steps = computed(() => {
    const tracker = this.tracker();
    return STEPS.map(([t, d], index) => ({
      t,
      d,
      num: index + 1,
      done: tracker.done || index < tracker.step,
      current: !tracker.done && index === tracker.step,
    }));
  });
  readonly chatLabel = computed(() => {
    const step = this.tracker().step;
    return (
      'WhatsApp chat with Aara, step ' + (step + 1) + ': ' + STEPS[step][0]
    );
  });
  readonly typing = computed(() => {
    const progress = this.progress();
    return BOT_MESSAGES.some(
      (index) =>
        progress < MESSAGE_TIMES[index] &&
        progress >= MESSAGE_TIMES[index] - 0.03,
    );
  });
  readonly showHint = computed(
    () => !this.reducedMotion && this.progress() < 0.95,
  );

  visible(index: number): boolean {
    return this.progress() >= MESSAGE_TIMES[index];
  }

  constructor() {
    afterNextRender(() => {
      if (this.reducedMotion) return;
      const section = this.section().nativeElement;
      let target = 0;
      let current = 0;
      let frame = 0;
      let width = window.innerWidth;
      let shortestHeight = window.innerHeight;
      const glide = () => {
        const difference = target - current;
        current =
          Math.abs(difference) < 0.0015 ? target : current + difference * 0.2;
        this.progress.set(Math.round(current * 400) / 400);
        frame = current === target ? 0 : requestAnimationFrame(glide);
      };
      const advanceTo = (progress: number) => {
        target = progress;
        if (!frame && current !== target) frame = requestAnimationFrame(glide);
      };

      // An extra-tall preview shows the scene in place and plays it while visible.
      let previewActive = false;
      let scrollProgress = 0;
      let timedProgress = 0;
      const measurePreview = (bounds: DOMRect, height: number) => {
        const top = Math.max(-900, -bounds.top);
        const bottom = Math.min(2772, height - bounds.top);
        if (bottom <= top) {
          previewActive = false;
          return;
        }

        const spareRoom = bounds.height - (bottom - top);
        const padding = Math.abs(spareRoom) < 240 ? 120 : 0;
        const start = Math.min(0, spareRoom) - padding;
        const end = Math.max(0, spareRoom) + padding;
        previewActive = top >= start - 40 && top <= end + 40;
        if (bottom < bounds.height * 0.4) timedProgress = 0;
        scrollProgress =
          end - start >= 700
            ? Math.max(0, Math.min(1, (top - start) / (end - start) / 0.9))
            : 0;
        advanceTo(Math.max(scrollProgress, timedProgress));
      };
      const measure = () => {
        const bounds = section.getBoundingClientRect();
        const height = window.innerHeight;
        if (!this.live()) {
          measurePreview(bounds, height);
          return;
        }
        advanceTo(
          Math.max(
            0,
            Math.min(
              1,
              -bounds.top / Math.max(1, bounds.height - height) / 0.9,
            ),
          ),
        );

        if (width !== window.innerWidth) {
          width = window.innerWidth;
          shortestHeight = height;
        }
        shortestHeight = Math.min(shortestHeight, height);
        const narrow = width <= 820;
        const scale = narrow
          ? Math.min(0.5, (shortestHeight - 400) / 690)
          : Math.min(0.92, (height - 150) / 690);
        this.zoom.set(
          Math.round(Math.max(narrow ? 0.34 : 0.4, scale) * 1000) / 1000,
        );
      };

      measure();
      const previewTimer = this.live()
        ? 0
        : window.setInterval(() => {
            if (!previewActive || timedProgress >= 1) return;
            timedProgress = Math.min(
              1,
              Math.max(timedProgress, scrollProgress) + 0.1 / 10.5,
            );
            advanceTo(timedProgress);
          }, 100);
      window.addEventListener('scroll', measure, { passive: true });
      window.addEventListener('resize', measure);
      this.destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        clearInterval(previewTimer);
        window.removeEventListener('scroll', measure);
        window.removeEventListener('resize', measure);
      });
    });
  }
}
