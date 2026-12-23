import { describe, expect, it } from 'vitest';
import {
  advanceAdaptiveState,
  createAdaptiveState,
  generateNextAdaptiveChallenge,
  getAdaptiveTransitionBanner,
} from './adaptive';

describe('Real-Time Adaptive Complexity Engine', () => {
  it('levels up after 2 consecutive clean first-try answers without hints', () => {
    let state = createAdaptiveState(1);
    state = advanceAdaptiveState(state, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    expect(state.currentDifficulty).toBe(1);
    expect(state.lastTransition).toBe('same');

    state = advanceAdaptiveState(state, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    expect(state.currentDifficulty).toBe(2);
    expect(state.lastTransition).toBe('up');
    expect(getAdaptiveTransitionBanner(state.lastTransition, state.currentDifficulty)).not.toBeNull();

    // Two more clean answers reach level 3
    state = advanceAdaptiveState(state, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    state = advanceAdaptiveState(state, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    expect(state.currentDifficulty).toBe(3);
    expect(state.lastTransition).toBe('up');
  });

  it('levels down after 2 consecutive struggles or a heavy struggle (>=3 attempts)', () => {
    let state = createAdaptiveState(3);
    // Heavy struggle drops immediately by 1
    state = advanceAdaptiveState(state, { correctOnFirstTry: false, attempts: 3, hintsUsed: 2 });
    expect(state.currentDifficulty).toBe(2);
    expect(state.lastTransition).toBe('down');

    // Two mild struggles (2 attempts each) drop from 2 to 1
    state = advanceAdaptiveState(state, { correctOnFirstTry: false, attempts: 2, hintsUsed: 1 });
    expect(state.currentDifficulty).toBe(2);
    state = advanceAdaptiveState(state, { correctOnFirstTry: false, attempts: 2, hintsUsed: 1 });
    expect(state.currentDifficulty).toBe(1);
    expect(state.lastTransition).toBe('down');
  });

  it('clamps difficulty between 1 and 3', () => {
    let low = createAdaptiveState(1);
    low = advanceAdaptiveState(low, { correctOnFirstTry: false, attempts: 5, hintsUsed: 2 });
    expect(low.currentDifficulty).toBe(1);

    let high = createAdaptiveState(3);
    high = advanceAdaptiveState(high, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    high = advanceAdaptiveState(high, { correctOnFirstTry: true, attempts: 1, hintsUsed: 0 });
    expect(high.currentDifficulty).toBe(3);
  });

  it('dynamically generates challenges matching the adapted difficulty', () => {
    const seen = new Set<string>();
    const ch1 = generateNextAdaptiveChallenge({
      zoneId: 'bodega',
      grade: 3,
      difficulty: 1,
      slotIndex: 0,
      seenSignatures: seen,
      questionIndex: 0,
    });
    const ch3 = generateNextAdaptiveChallenge({
      zoneId: 'bodega',
      grade: 3,
      difficulty: 3,
      slotIndex: 1,
      seenSignatures: seen,
      questionIndex: 1,
    });
    expect(ch1.difficulty).toBe(1);
    expect(ch3.difficulty).toBe(3);
  });
});
