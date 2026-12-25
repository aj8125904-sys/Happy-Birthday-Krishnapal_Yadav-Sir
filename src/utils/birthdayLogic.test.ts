import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUDIO_BED_END,
  AUDIO_BED_START,
  BALLOON_WISHES,
  SCENE_ORDER,
  WISH_OPTIONS,
  applyPinKey,
  computeCutFraction,
  computeLoopedTime,
  computeMicThreshold,
  computePortraitColor,
  computeSmileColor,
  formatCelebrateCall,
  formatPinDots,
  getLyricsState,
  getPreviousScene,
  getTargetVolume,
  isWithinCutStart,
  isWithinCutTrack,
  shouldFinishCut,
  shouldShowLights,
} from './birthdayLogic';

test('scene navigation follows the exact original sequence', () => {
  assert.deepEqual(SCENE_ORDER, [0, 1, 9, 2, 3, 10, 4, 5, 11, 6, 7, 8]);
  assert.equal(getPreviousScene(0), 0);
  assert.equal(getPreviousScene(9), 1);
  assert.equal(getPreviousScene(2), 9);
  assert.equal(getPreviousScene(10), 3);
  assert.equal(getPreviousScene(4), 10);
  assert.equal(getPreviousScene(11), 5);
  assert.equal(getPreviousScene(6), 11);
  assert.equal(getPreviousScene(8), 7);
});

test('lights turn on only for scenes 2 through 8', () => {
  assert.equal(shouldShowLights(0), false);
  assert.equal(shouldShowLights(1), false);
  assert.equal(shouldShowLights(9), false);
  assert.equal(shouldShowLights(10), false);
  assert.equal(shouldShowLights(11), false);
  assert.equal(shouldShowLights(2), true);
  assert.equal(shouldShowLights(5), true);
  assert.equal(shouldShowLights(8), true);
});

test('PIN validation unlocks on 2512 and resets on wrong 4 digits', () => {
  assert.deepEqual(applyPinKey('', '2'), { pin: '2', unlocked: false, error: false });
  assert.deepEqual(applyPinKey('25', '⌫'), { pin: '2', unlocked: false, error: false });
  assert.deepEqual(applyPinKey('251', '↺'), { pin: '', unlocked: false, error: false });
  assert.deepEqual(applyPinKey('251', 'x'), { pin: '251', unlocked: false, error: false });
  assert.deepEqual(applyPinKey('251', '2'), { pin: '2512', unlocked: true, error: false });
  assert.deepEqual(applyPinKey('123', '4'), { pin: '', unlocked: false, error: true });
  assert.equal(formatPinDots('25'), '●●○○');
  assert.equal(formatPinDots(''), '○○○○');
});

test('audio bed loop and lyrics sync compute accurate timestamps', () => {
  assert.equal(computeLoopedTime(40, false, false), null);
  assert.equal(computeLoopedTime(75, true, false), null);
  assert.equal(computeLoopedTime(75, false, true), null);
  const looped = computeLoopedTime(AUDIO_BED_END + 2, false, false);
  assert.ok(looped !== null && Math.abs(looped - (AUDIO_BED_START + 2)) < 0.001);

  assert.equal(getTargetVolume(7), 0.37);
  assert.equal(getTargetVolume(8), 0.67);
  assert.equal(getTargetVolume(3), 0.62);

  assert.deepEqual(getLyricsState(40, false), { show: false, second: false });
  assert.deepEqual(getLyricsState(42, true), { show: false, second: false });
  assert.deepEqual(getLyricsState(42, false), { show: true, second: false });
  assert.deepEqual(getLyricsState(44, false), { show: true, second: true });
  assert.deepEqual(getLyricsState(47, false), { show: false, second: false });
});

test('cake cutting bounds and fraction clamp correctly', () => {
  assert.equal(isWithinCutStart(100, 10, 97, 0, 6), true);
  assert.equal(isWithinCutStart(200, 10, 97, 0, 6), false);
  assert.equal(isWithinCutTrack(140, 97, 6), true);
  assert.equal(isWithinCutTrack(150, 97, 6), false);
  assert.equal(computeCutFraction(50, 0, 100), 0.5);
  assert.equal(computeCutFraction(-20, 0, 100), 0);
  assert.equal(computeCutFraction(150, 0, 100), 1);
  assert.equal(shouldFinishCut(0.92), false);
  assert.equal(shouldFinishCut(0.93), true);
});

test('canvas color ramps, wishes data, and mic threshold match spec', () => {
  assert.equal(computePortraitColor(0.75), '#ffdf8d');
  assert.equal(computePortraitColor(0.5), '#9ce6ff');
  assert.equal(computePortraitColor(0.2), '#4e91e5');
  assert.equal(computeSmileColor(0.85), '#fff5a7');
  assert.equal(computeSmileColor(0.65), '#66ffe3');
  assert.equal(computeSmileColor(0.4), '#4ac4eb');
  assert.equal(computeSmileColor(0.2), '#007bb9');
  assert.equal(BALLOON_WISHES.length, 4);
  assert.equal(WISH_OPTIONS.length, 3);
  assert.equal(
    formatCelebrateCall(['Good news', 'Loud laughter', 'An extra slice']),
    'celebrate([\n    "Good news",\n    "Loud laughter",\n    "An extra slice"\n])',
  );
  assert.equal(computeMicThreshold(0.005), 0.025);
  assert.equal(computeMicThreshold(0.1), 0.16);
});
