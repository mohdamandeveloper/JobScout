import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationComponent } from './navigation/navigation.component';
import { HeroComponent } from './hero/hero.component';
import { ResultsComponent } from './results/results.component';
import { HowItWorksComponent } from './how-it-works/how-it-works.component';
import { FeaturesComponent } from './features/features.component';
import { WhyJobscoutComponent } from './why-jobscout/why-jobscout.component';
import { StoriesComponent } from './stories/stories.component';
import { FaqComponent } from './faq/faq.component';
import { ClosingCtaComponent } from './closing-cta/closing-cta.component';
import { FooterComponent } from './footer/footer.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { TermsOfUseComponent } from './terms-of-use/terms-of-use.component';

@Component({
  selector: 'site-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  imports: [
    NavigationComponent,
    HeroComponent,
    ResultsComponent,
    HowItWorksComponent,
    FeaturesComponent,
    WhyJobscoutComponent,
    StoriesComponent,
    FaqComponent,
    ClosingCtaComponent,
    FooterComponent,
    PrivacyPolicyComponent,
    TermsOfUseComponent,
  ],
})
export class AppComponent {
  readonly pageKind = this.resolvePageKind();
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');
  private readonly destroyRef = inject(DestroyRef);
  readonly animate = signal(
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  constructor() {
    afterNextRender(() => {
      if (this.pageKind !== 'home') return;
      if (!this.animate()) return;
      const targets = this.page().nativeElement.querySelectorAll('.s-rv');
      if (!('IntersectionObserver' in window)) {
        targets.forEach((target) => target.classList.add('in'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.intersectionRatio >= 0.15)
              entry.target.classList.add('in');
            else if (!entry.isIntersecting) entry.target.classList.remove('in');
          }
        },
        { threshold: [0, 0.15] },
      );
      targets.forEach((target) => observer.observe(target));
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private resolvePageKind(): 'home' | 'privacy' | 'terms' {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/privacy') return 'privacy';
    if (path === '/terms') return 'terms';
    return 'home';
  }

  scrollHome(event: MouseEvent): void {
    event.preventDefault();
    this.page().nativeElement.scrollIntoView({
      behavior: this.animate() ? 'smooth' : 'auto',
    });
    if (location.hash)
      history.replaceState(
        history.state,
        '',
        location.pathname + location.search,
      );
  }
}
