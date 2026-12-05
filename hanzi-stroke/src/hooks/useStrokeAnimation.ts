import { useCallback, useEffect, useRef, useState } from 'react';
import type { CharacterData } from '../lib/hanzi';
import { medianLength } from '../lib/hanzi';

export type Speed = 'slow' | 'normal' | 'fast';

/** Median travel speed, in data-space pixels per second. */
export const SPEED_PX_PER_SEC: Record<Speed, number> = {
  slow: 420,
  normal: 820,
  fast: 1600,
};

export interface StrokeAnimation {
  strokeIndex: number;
  progress: number;
  isPlaying: boolean;
  isFinished: boolean;
  speed: Speed;
  overallProgress: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  restart: () => void;
  setSpeed: (speed: Speed) => void;
}

/**
 * A single source of truth for stroke playback.
 *
 * The hook advances `strokeIndex` / `progress` with requestAnimationFrame and
 * exposes transport actions. The canvas reads the state; the controls drive it.
 */
export function useStrokeAnimation(data: CharacterData | null, enabled = true): StrokeAnimation {
  const strokeCount = data?.strokeCount ?? 0;

  const [strokeIndex, setStrokeIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState<Speed>('normal');

  const indexRef = useRef(0);
  const progressRef = useRef(0);
  const playingRef = useRef(false);
  const speedRef = useRef<Speed>('normal');
  const dataRef = useRef<CharacterData | null>(data);
  const enabledRef = useRef(enabled);
  const lastTsRef = useRef<number | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const apply = useCallback((index: number, value: number) => {
    indexRef.current = index;
    progressRef.current = value;
    setStrokeIndex(index);
    setProgress(value);
  }, []);

  const stop = useCallback(() => {
    playingRef.current = false;
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const current = dataRef.current;
    if (!current || current.strokeCount === 0) return;
    if (indexRef.current >= current.strokeCount) {
      apply(0, 0);
    }
    lastTsRef.current = null;
    playingRef.current = true;
    setIsPlaying(true);
  }, [apply]);

  const pause = useCallback(() => {
    lastTsRef.current = null;
    stop();
  }, [stop]);

  const toggle = useCallback(() => {
    if (playingRef.current) pause();
    else play();
  }, [pause, play]);

  const next = useCallback(() => {
    const current = dataRef.current;
    if (!current) return;
    stop();
    const target = Math.min(indexRef.current + 1, current.strokeCount);
    apply(target, target >= current.strokeCount ? 1 : 0);
  }, [apply, stop]);

  const prev = useCallback(() => {
    const current = dataRef.current;
    if (!current) return;
    stop();
    // Mid-stroke: jump back to the start of the current stroke first.
    if (progressRef.current > 0.02 && indexRef.current < current.strokeCount) {
      apply(indexRef.current, 0);
      return;
    }
    apply(Math.max(indexRef.current - 1, 0), 0);
  }, [apply, stop]);

  const restart = useCallback(() => {
    const current = dataRef.current;
    if (!current) return;
    apply(0, 0);
    lastTsRef.current = null;
    playingRef.current = true;
    setIsPlaying(true);
  }, [apply]);

  const setSpeed = useCallback((value: Speed) => {
    speedRef.current = value;
    setSpeedState(value);
  }, []);

  // Reset and auto-play whenever a new character arrives.
  useEffect(() => {
    indexRef.current = 0;
    progressRef.current = 0;
    lastTsRef.current = null;
    setStrokeIndex(0);
    setProgress(0);
    const auto = !!data && data.strokeCount > 0 && enabledRef.current;
    playingRef.current = auto;
    setIsPlaying(auto);
  }, [data]);

  // Practice mode pauses playback; returning to animation does not auto-resume.
  useEffect(() => {
    enabledRef.current = enabled;
    if (!enabled) {
      lastTsRef.current = null;
      playingRef.current = false;
      setIsPlaying(false);
    }
  }, [enabled]);

  // The animation loop. Speed is read from a ref so changing it never restarts
  // the loop, and the elapsed time is clamped to survive background tabs.
  useEffect(() => {
    if (!isPlaying) return;
    const initial = dataRef.current;
    if (!initial || initial.strokeCount === 0) return;

    let raf = 0;
    lastTsRef.current = null;

    const tick = (timestamp: number) => {
      const current = dataRef.current;
      if (!current) return;

      if (lastTsRef.current == null) {
        lastTsRef.current = timestamp;
        raf = requestAnimationFrame(tick);
        return;
      }

      let delta = (timestamp - lastTsRef.current) / 1000;
      lastTsRef.current = timestamp;
      if (!Number.isFinite(delta) || delta < 0) delta = 0;
      if (delta > 0.12) delta = 0.12;

      let index = indexRef.current;
      let value = progressRef.current;
      let remaining = delta;

      while (remaining > 0 && index < current.strokeCount) {
        const median = current.medians[index] ?? [];
        const length = Math.max(medianLength(median), 24);
        const duration = length / SPEED_PX_PER_SEC[speedRef.current];
        const left = (1 - value) * duration;

        if (remaining < left) {
          value += remaining / duration;
          remaining = 0;
        } else {
          remaining -= left;
          index += 1;
          value = 0;
        }
      }

      if (index >= current.strokeCount) {
        indexRef.current = current.strokeCount;
        progressRef.current = 1;
        setStrokeIndex(current.strokeCount);
        setProgress(1);
        playingRef.current = false;
        setIsPlaying(false);
        return;
      }

      indexRef.current = index;
      progressRef.current = value;
      setStrokeIndex(index);
      setProgress(value);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, data]);

  const isFinished = strokeCount > 0 && strokeIndex >= strokeCount;
  const overallProgress =
    strokeCount > 0
      ? Math.min(
          (Math.min(strokeIndex, strokeCount) + (strokeIndex < strokeCount ? progress : 0)) / strokeCount,
          1,
        )
      : 0;

  return {
    strokeIndex,
    progress,
    isPlaying,
    isFinished,
    speed,
    overallProgress,
    play,
    pause,
    toggle,
    next,
    prev,
    restart,
    setSpeed,
  };
}
