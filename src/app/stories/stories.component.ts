import { Component, ViewEncapsulation } from '@angular/core';
const Q = (t: string, n: string, r: string, bg: string) => ({
  t,
  n,
  r,
  bg,
  i: n.charAt(0),
});
const repeatQuotes = (items: ReturnType<typeof Q>[]) => items.concat(items);

const STORIES_FIRST = [
  Q(
    'Asked for React roles, got React roles. Not one random sales job in my chat. Felt illegal.',
    'Arjun Mehta',
    'Fresher, Bengaluru',
    '#C9D7FF',
  ),
  Q(
    'The “why it fits” bit is lowkey the best part. I reused half of it in my cover note.',
    'Sneha Kulkarni',
    'Analyst, 2 yrs, Mumbai',
    '#CFF0DD',
  ),
  Q(
    'I mute every job app. I don’t mute WhatsApp. That’s the whole hack, honestly.',
    'Kabir Thakur',
    'B.Tech graduate, Delhi',
    '#F4D2E4',
  ),
  Q(
    'Job hunting while still employed is awkward. Here it’s just another chat, nobody at work clocks it.',
    'Farhan Ali',
    'Software Engineer, Hyderabad',
    '#FFE7A3',
  ),
];

const STORIES_SECOND = [
  Q(
    'ATS score was 61. Fixed the three things Aara flagged, sent it again, got 84. Same night.',
    'Aparna Bose',
    'B.Com ’26, Delhi',
    '#FFD7B0',
  ),
  Q(
    'Saw the analyst opening on WhatsApp before it even hit our placement group. Applied first.',
    'Nikhil Rao',
    'BBA ’26, Bengaluru',
    '#C9D7FF',
  ),
  Q(
    'Set it to Remote and it stayed Remote. No “hybrid, 4 days in office” plot twists.',
    'Priya Nair',
    'Designer, 3 yrs, Kochi',
    '#CFF0DD',
  ),
  Q(
    'Applied to 12 jobs instead of 60 and got more callbacks than all of last semester.',
    'Rohit Kumar',
    'B.Tech CSE ’26, Vellore',
    '#F4D2E4',
  ),
];

@Component({
  selector: 'site-stories',
  templateUrl: './stories.component.html',
  styleUrl: './stories.component.scss',
  encapsulation: ViewEncapsulation.None,
  preserveWhitespaces: true,
})
export class StoriesComponent {
  readonly st1 = repeatQuotes(STORIES_FIRST);
  readonly st2 = repeatQuotes(STORIES_SECOND);
}
