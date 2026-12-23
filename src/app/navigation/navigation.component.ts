import {
  Component,
  ViewEncapsulation,
  HostListener,
  input,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'site-navigation',
  templateUrl: './navigation.component.html',
  styleUrl: './navigation.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class NavigationComponent {
  readonly live = input(false);
  readonly goHome = output<MouseEvent>();
  readonly minimized = signal(false);
  readonly menuOpen = signal(false);

  @HostListener('window:scroll')
  updateNavigation(): void {
    this.minimized.set(window.scrollY > 120);
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  scrollHome(event: MouseEvent): void {
    this.closeMenu();
    this.goHome.emit(event);
  }
}
