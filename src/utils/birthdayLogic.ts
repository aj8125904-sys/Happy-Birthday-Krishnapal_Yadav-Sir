export const SCENE_ORDER = [0, 1, 9, 2, 3, 10, 4, 5, 11, 6, 7, 8] as const;
export type SceneId = (typeof SCENE_ORDER)[number];

export const CORRECT_PIN = '2512';

export const AUDIO_BED_START = 55.04;
export const AUDIO_BED_END = 73.8;
export const AUDIO_CLOSING = 80.18;
export const LYRICS_START = 41.02;
export const LYRICS_SECOND = 43.05;
export const LYRICS_END = 46.08;

export const BALLOON_LABELS = ['{ }', '.py', '( )', '</>'] as const;

export const BALLOON_WISHES: ReadonlyArray<readonly [string, string]> = [
  [
    'debug = False',
    'A birthday with no bugs to fix, no deadlines, and time for a second slice of cake.',
  ],
  [
    'print("Sir, chal gaya!")',
    'I hope you hear this today from the student who was ready to give up yesterday.',
  ],
  [
    'while True: smile()',
    'May the only infinite loop in your day be people wishing you well.',
  ],
  [
    'inbox.open()',
    "I hope one of your current students messages you today to tell you how much they've learned from you.",
  ],
];

export const WISH_OPTIONS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['Joy', ['Good news', 'Loud laughter', 'An extra slice']],
  ['Peace', ['A slow morning', 'Hot chai', 'No notifications']],
  ['Success', ['A bold idea', 'Time to build it', 'A proud moment']],
];

export const FINALE_COLORS = [
  '#ffce59',
  '#488aff',
  '#75f5df',
  '#f9a5bc',
  '#d4b0ff',
  '#fffcdd',
] as const;

export const FINALE_CHEERS = [
  'One more for Sir!',
  'Happy birthday!',
  'Cheers, Sir!',
] as const;

export const PORTRAIT_SYMBOLS =
  'def_sir():returnTrue01print()forxinrange(25){}[]#Python';

export const SMILE_LINES = [
  'def teach(student):  return confidence  ',
  'while True:  keep_learning()   ',
  'print("Happy Birthday, Sir!")   ',
  'if bug:  try_again()   ',
  'class Mentor:  patience = float("inf")   ',
] as const;

export function getPreviousScene(current: SceneId): SceneId {
  const index = SCENE_ORDER.indexOf(current);
  if (index <= 0) {
    return 0;
  }
  return SCENE_ORDER[index - 1];
}

export function shouldShowLights(scene: SceneId): boolean {
  return scene >= 2 && scene <= 8;
}

export interface PinResult {
  pin: string;
  unlocked: boolean;
  error: boolean;
}

export function applyPinKey(currentPin: string, key: string): PinResult {
  let next = currentPin;
  if (key === '↺') {
    next = '';
  } else if (key === '⌫') {
    next = currentPin.slice(0, -1);
  } else if (/^\d$/.test(key) && currentPin.length < 4) {
    next = currentPin + key;
  }

  if (next.length === 4) {
    if (next === CORRECT_PIN) {
      return { pin: next, unlocked: true, error: false };
    }
    return { pin: '', unlocked: false, error: true };
  }

  return { pin: next, unlocked: false, error: false };
}

export function formatPinDots(pin: string): string {
  const clamped = Math.max(0, Math.min(4, pin.length));
  return '●'.repeat(clamped) + '○'.repeat(4 - clamped);
}

export function computeLoopedTime(
  currentTime: number,
  closingMode: boolean,
  seeking: boolean,
): number | null {
  if (closingMode || seeking || currentTime < AUDIO_BED_END) {
    return null;
  }
  return (
    AUDIO_BED_START +
    ((currentTime - AUDIO_BED_END) % (AUDIO_BED_END - AUDIO_BED_START))
  );
}

export function getTargetVolume(scene: SceneId): number {
  if (scene === 8) return 0.67;
  if (scene === 7) return 0.37;
  return 0.62;
}

export function getLyricsState(
  currentTime: number,
  paused: boolean,
): { show: boolean; second: boolean } {
  const show = !paused && currentTime >= LYRICS_START && currentTime < LYRICS_END;
  return { show, second: show && currentTime >= LYRICS_SECOND };
}

export function isWithinCutStart(
  pointerX: number,
  pointerY: number,
  guideLeft: number,
  guideTop: number,
  guideWidth: number,
): boolean {
  return (
    Math.abs(pointerX - guideLeft - guideWidth / 2) <= 37 &&
    Math.abs(pointerY - guideTop) <= 42
  );
}

export function isWithinCutTrack(
  pointerX: number,
  guideLeft: number,
  guideWidth: number,
): boolean {
  return Math.abs(pointerX - guideLeft - guideWidth / 2) <= 46;
}

export function computeCutFraction(
  pointerY: number,
  guideTop: number,
  guideHeight: number,
): number {
  if (guideHeight <= 0) return 0;
  return Math.min(1, Math.max(0, (pointerY - guideTop) / guideHeight));
}

export function shouldFinishCut(fraction: number): boolean {
  return fraction >= 0.93;
}

export function computePortraitColor(luminance: number): string {
  if (luminance > 0.68) return '#ffdf8d';
  if (luminance > 0.38) return '#9ce6ff';
  return '#4e91e5';
}

export function computeSmileColor(luminance: number): string {
  if (luminance > 0.78) return '#fff5a7';
  if (luminance > 0.6) return '#66ffe3';
  if (luminance > 0.34) return '#4ac4eb';
  return '#007bb9';
}

export function formatCelebrateCall(items: readonly string[]): string {
  return `celebrate([\n    ${items.map((x) => JSON.stringify(x)).join(',\n    ')}\n])`;
}

export function computeMicThreshold(floor: number): number {
  return Math.min(0.16, Math.max(0.025, floor * 2.7));
}
