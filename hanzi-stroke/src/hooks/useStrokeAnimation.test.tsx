import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { CharacterData } from '../lib/hanzi';
import { useStrokeAnimation, SPEED_PX_PER_SEC } from './useStrokeAnimation';

function makeData(strokeCount: number, medianLength = 400): CharacterData {
  return {
    character: '永',
    strokes: Array(strokeCount).fill('M0 0 L1 1 Z'),
    medians: Array.from({ length: strokeCount }, () => [
      [0, 0],
      [medianLength, 0],
    ]),
    strokeCount,
  };
}

/**
 * The hook resets whenever `data`'s *reference* changes, so every test must
 * pass a single stable object through `initialProps`.
 */
function useHook(initialData: CharacterData | null, enabled = true) {
  return renderHook(
    ({ data, active }: { data: CharacterData | null; active: boolean }) =>
      useStrokeAnimation(data, active),
    { initialProps: { data: initialData, active: enabled } },
  );
}

// Capture requestAnimationFrame callbacks so tests can drive time manually.
let frames: FrameRequestCallback[] = [];
const frameId = () => frames.length + 1;

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frameId();
  });
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Advance the rAF loop by `count` frames at a ~16ms cadence. */
function advance(count: number, startTs = 0) {
  for (let i = 0; i < count; i += 1) {
    const due = frames.splice(0, frames.length);
    act(() => {
      due.forEach((cb) => cb(startTs + (i + 1) * 16));
    });
  }
}

describe('useStrokeAnimation', () => {
  it('auto-plays when a character with strokes loads', () => {
    const { result } = useHook(makeData(5));
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.strokeIndex).toBe(0);
    expect(result.current.progress).toBe(0);
    expect(result.current.overallProgress).toBe(0);
  });

  it('does not auto-play in disabled (practice) mode', () => {
    const { result } = useHook(makeData(5), false);
    expect(result.current.isPlaying).toBe(false);
  });

  it('advances strokes as frames are driven', () => {
    const { result } = useHook(makeData(2));
    // 400px stroke at 820px/s ≈ 0.49s → ~31 frames for one stroke.
    advance(30);
    expect(result.current.strokeIndex).toBeLessThan(2);
    advance(40);
    expect(result.current.isFinished).toBe(true);
    expect(result.current.progress).toBe(1);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.overallProgress).toBe(1);
  });

  it('supports next / prev / restart transport', () => {
    const { result } = useHook(makeData(5), false);

    act(() => result.current.next());
    expect(result.current.strokeIndex).toBe(1);
    expect(result.current.progress).toBe(0);

    act(() => result.current.prev());
    expect(result.current.strokeIndex).toBe(0);

    act(() => result.current.restart());
    expect(result.current.strokeIndex).toBe(0);
    expect(result.current.isPlaying).toBe(true);

    // Fast-forward to the end.
    act(() => result.current.next());
    act(() => result.current.next());
    act(() => result.current.next());
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.strokeIndex).toBe(5);
    expect(result.current.isFinished).toBe(true);
  });

  it('prev returns to the start of the current stroke when mid-stroke', () => {
    const { result } = useHook(makeData(5));
    advance(30); // progress into stroke 0
    const indexBefore = result.current.strokeIndex;
    expect(result.current.progress).toBeGreaterThan(0.02);

    act(() => result.current.prev());
    expect(result.current.strokeIndex).toBe(indexBefore);
    expect(result.current.progress).toBe(0);
  });

  it('no-ops transport actions when there is no data', () => {
    const { result } = useHook(null);
    act(() => result.current.next());
    act(() => result.current.prev());
    act(() => result.current.restart());
    act(() => result.current.play());
    expect(result.current.strokeIndex).toBe(0);
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.overallProgress).toBe(0);
  });

  it('updates speed without restarting the loop', () => {
    const { result } = useHook(makeData(3));
    expect(result.current.speed).toBe('normal');
    act(() => result.current.setSpeed('fast'));
    expect(result.current.speed).toBe('fast');
    act(() => result.current.setSpeed('slow'));
    expect(result.current.speed).toBe('slow');
    expect(SPEED_PX_PER_SEC.fast).toBeGreaterThan(SPEED_PX_PER_SEC.normal);
  });
});
