import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'site-terms-of-use',
  templateUrl: './terms-of-use.component.html',
  styleUrl: './terms-of-use.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class TermsOfUseComponent {
  constructor() {
    document.title = 'Terms of Use | JobScout';
  }
}
