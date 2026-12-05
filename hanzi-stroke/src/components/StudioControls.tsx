import type { ReactNode } from 'react';
import type { Speed, StrokeAnimation } from '../hooks/useStrokeAnimation';
import type { CanvasSize } from './CalligraphyCanvas';

interface StudioControlsProps {
  anim: StrokeAnimation;
  strokeCount: number;
  mode: 'animation' | 'practice';
  showGrid: boolean;
  showGhost: boolean;
  onToggleGrid: () => void;
  onToggleGhost: () => void;
  canvasSize: CanvasSize;
  onCanvasSizeChange: (size: CanvasSize) => void;
}

const SPEEDS: { value: Speed; label: string }[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

const CANVAS_SIZES: { value: CanvasSize; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-900/10 bg-parchment-50 text-ink-800 shadow-sm transition hover:border-ink-900/20 hover:bg-parchment-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100"
    >
      {children}
    </button>
  );
}

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? 'border-vermilion-600/25 bg-vermilion-50 text-vermilion-700'
          : 'border-ink-900/10 bg-parchment-50 text-ink-800/50 hover:text-ink-800/80'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full transition ${
          active ? 'bg-vermilion-500' : 'bg-ink-800/20'
        }`}
      />
      {children}
    </button>
  );
}

export default function StudioControls({
  anim,
  strokeCount,
  mode,
  showGrid,
  showGhost,
  onToggleGrid,
  onToggleGhost,
  canvasSize,
  onCanvasSizeChange,
}: StudioControlsProps) {
  const hasStrokes = strokeCount > 0;
  const currentStroke = Math.min(anim.strokeIndex + 1, strokeCount);
  const percent = Math.round(anim.overallProgress * 100);
  const atStart = anim.strokeIndex === 0 && anim.progress === 0;

  return (
    <div className="mt-5 space-y-4">
      {mode === 'animation' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <IconButton label="Previous stroke" onClick={anim.prev} disabled={atStart || !hasStrokes}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IconButton>

              <button
                type="button"
                onClick={anim.toggle}
                disabled={!hasStrokes}
                aria-label={anim.isPlaying ? 'Pause' : anim.isFinished ? 'Replay' : 'Play'}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-vermilion-600 text-parchment-50 shadow-[0_10px_20px_-8px_rgba(166,44,36,0.65)] transition hover:bg-vermilion-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
              >
                {anim.isPlaying ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                    <rect x="7" y="5" width="3.5" height="14" rx="1" />
                    <rect x="13.5" y="5" width="3.5" height="14" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor">
                    <path d="M8 5.5v13a1 1 0 001.53.85l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z" />
                  </svg>
                )}
              </button>

              <IconButton label="Next stroke" onClick={anim.next} disabled={anim.isFinished || !hasStrokes}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IconButton>

              <IconButton label="Restart" onClick={anim.restart} disabled={!hasStrokes}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12a9 9 0 109-9 9 9 0 00-6.36 2.64L3 8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IconButton>
            </div>

            <div className="inline-flex items-center rounded-full border border-ink-900/10 bg-parchment-100/70 p-0.5">
              {SPEEDS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => anim.setSpeed(item.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    anim.speed === item.value
                      ? 'bg-ink-900 text-parchment-50 shadow-sm'
                      : 'text-ink-800/60 hover:text-ink-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
              <span className="text-ink-800/55">
                {hasStrokes ? (
                  <>
                    Stroke <span className="font-semibold text-ink-900">{currentStroke}</span> of{' '}
                    <span className="font-semibold text-ink-900">{strokeCount}</span>
                  </>
                ) : (
                  'No stroke data'
                )}
              </span>
              <span className="tabular-nums text-vermilion-700">{percent}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ink-900/10">
              <div
                className="h-full rounded-full bg-vermilion-500 transition-[width] duration-100 ease-linear"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <p className="rounded-xl border border-ink-900/10 bg-parchment-100/60 px-4 py-3 text-center text-xs text-ink-800/60">
          Use your mouse or finger to trace over the faint character. Switch back to{' '}
          <span className="font-semibold text-ink-900">Animate</span> to watch the strokes again.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/10 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Toggle active={showGrid} onClick={onToggleGrid}>
            Grid <span className="font-hanzi text-[11px] font-normal">田字格</span>
          </Toggle>
          <Toggle active={showGhost} onClick={onToggleGhost}>
            Ghost guide
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-ink-800/50">Size</span>
          <div className="inline-flex items-center rounded-full border border-ink-900/10 bg-parchment-100/70 p-0.5">
            {CANVAS_SIZES.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onCanvasSizeChange(item.value)}
                aria-pressed={canvasSize === item.value}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  canvasSize === item.value
                    ? 'bg-ink-900 text-parchment-50 shadow-sm'
                    : 'text-ink-800/60 hover:text-ink-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <span className="hidden text-[11px] text-ink-800/35 sm:inline">
          Space to play · ← → to step
        </span>
      </div>
    </div>
  );
}
