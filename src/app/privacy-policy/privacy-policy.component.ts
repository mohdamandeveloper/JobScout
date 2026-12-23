import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'site-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class PrivacyPolicyComponent {
  constructor() {
    document.title = 'Privacy Policy | JobScout';
  }
}
