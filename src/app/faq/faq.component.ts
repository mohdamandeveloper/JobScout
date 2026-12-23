import { Component, ViewEncapsulation, signal } from '@angular/core';
const QUESTIONS = [
  [
    'What do I actually get from JobScout?',
    'Jobs that fit your profile, sent to your WhatsApp. Each one shows why it fits and where it was posted, so you stop checking ten job sites a day.',
  ],
  [
    'Is it really free?',
    'Free to start. Your matches are always free and your first 10 job views are on us. After that, opening a job’s full details costs 10 credits, and Aara shows the cost first.',
  ],
  [
    'Will I only get jobs that match me?',
    'Yes. Every role is scored against your profile, and you see the match % and the reasons. Roles outside your city or work mode never reach you.',
  ],
  [
    'I’m a fresher. Will this work for me?',
    'Yes. JobScout is built for students, fresh graduates and people with a few years of experience, across India. Internships too.',
  ],
  [
    'Can I get only Remote jobs, or only jobs in my city?',
    'Yes. Pick Remote or your city in your profile and that’s all you get.',
  ],
  [
    'Can it help my resume get past ATS filters?',
    'Yes. Send your resume to Aara and get your ATS score, plus exactly what to fix.',
  ],
  [
    'Does JobScout apply for me or share my details?',
    'No. Apply Now opens the company’s own careers page and you apply yourself. Nothing is sent in your name.',
  ],
  [
    'What does the match % mean?',
    'How closely your profile fits what the job post asks for. It is not your chance of being hired.',
  ],
  [
    'Do I need to download an app?',
    'No. JobScout works inside the WhatsApp you already have, in English.',
  ],
];

@Component({
  selector: 'site-faq',
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class FaqComponent {
  readonly faqs = QUESTIONS.map(([q, a]) => ({ q, a }));
  readonly openIndex = signal(0);

  toggle(index: number): void {
    this.openIndex.update((open) => (open === index ? -1 : index));
  }
}
