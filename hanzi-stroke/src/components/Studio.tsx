import { useEffect } from 'react';
import type { CharacterData, CharInfo } from '../lib/hanzi';
import { shortMeaning, splitReadings } from '../lib/hanzi';
import { useStrokeAnimation } from '../hooks/useStrokeAnimation';
import CalligraphyCanvas, { type CanvasSize } from './CalligraphyCanvas';
import StudioControls from './StudioControls';

type Mode = 'animation' | 'practice';

interface StudioProps {
  character: string;
  data: CharacterData | null;
  info?: CharInfo;
  loading: boolean;
  error: string | null;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  showGrid: boolean;
  showGhost: boolean;
  onToggleGrid: () => void;
  onToggleGhost: () => void;
  onRetry: () => void;
  canvasSize: CanvasSize;
  onCanvasSizeChange: (size: CanvasSize) => void;
}

type Tone = 'jade' | 'vermilion' | 'muted' | 'amber' | 'red';

const TONE_STYLES: Record<Tone, string> = {
  jade: 'border-emerald-600/20 bg-emerald-50 text-emerald-700',
  vermilion: 'border-vermilion-600/20 bg-vermilion-50 text-vermilion-700',
  muted: 'border-ink-900/10 bg-parchment-100 text-ink-800/60',
  amber: 'border-amber-500/25 bg-amber-50 text-amber-700',
  red: 'border-red-500/25 bg-red-50 text-red-700',
};

const DOT_STYLES: Record<Tone, string> = {
  jade: 'bg-emerald-500',
  vermilion: 'bg-vermilion-500',
  muted: 'bg-ink-800/35',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
};

function StatusBadge({ tone, label, pulse }: { tone: Tone; label: string; pulse?: boolean }) {
  return (
    <span
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${TONE_STYLES[tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[tone]} ${pulse ? 'animate-pulse' : ''}`} />
      {label}
    </span>
  );
}

function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div className="inline-flex items-center rounded-full border border-ink-900/10 bg-parchment-100/70 p-0.5">
      {(['animation', 'practice'] as Mode[]).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition ${
            mode === value
              ? 'bg-ink-900 text-parchment-50 shadow-sm'
              : 'text-ink-800/55 hover:text-ink-900'
          }`}
        >
          {value === 'animation' ? 'Animate' : 'Practice'}
        </button>
      ))}
    </div>
  );
}

export default function Studio({
  character,
  data,
  info,
  loading,
  error,
  mode,
  onModeChange,
  showGrid,
  showGhost,
  onToggleGrid,
  onToggleGhost,
  onRetry,
  canvasSize,
  onCanvasSizeChange,
}: StudioProps) {
  const anim = useStrokeAnimation(data, mode === 'animation');

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (mode !== 'animation') return;

      if (event.code === 'Space') {
        event.preventDefault();
        anim.toggle();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        anim.next();
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        anim.prev();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        anim.restart();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, anim.toggle, anim.next, anim.prev, anim.restart]);

  const readings = splitReadings(info?.pinyin ?? '');
  const primary = readings[0] ?? '';
  const secondary = readings.slice(1).join(' · ');
  const meaning = info?.meaning ? shortMeaning(info.meaning) : '';
  const strokeCount = data?.strokeCount ?? 0;

  let status: { tone: Tone; label: string; pulse?: boolean };
  if (loading) status = { tone: 'amber', label: 'Loading', pulse: true };
  else if (error) status = { tone: 'red', label: 'Unavailable' };
  else if (mode === 'practice') status = { tone: 'muted', label: 'Practice' };
  else if (anim.isFinished) status = { tone: 'vermilion', label: 'Complete' };
  else if (anim.isPlaying) status = { tone: 'jade', label: 'Playing', pulse: true };
  else status = { tone: 'muted', label: 'Paused' };

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-ink-900/10 bg-parchment-50/90 p-5 shadow-[0_30px_60px_-40px_rgba(60,45,30,0.55)] backdrop-blur-sm sm:p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-vermilion-500/40 to-transparent" />

      <div className="mx-auto w-full max-w-2xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-vermilion-600/15 bg-gradient-to-br from-parchment-50 to-parchment-200/60 shadow-inner">
            <span className="font-hanzi text-[2.15rem] leading-none text-ink-900">{character}</span>
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-vermilion-500/70" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <h2 className="font-hanzi text-2xl leading-none text-ink-900">
                {primary || '\u00a0'}
              </h2>
              {secondary && (
                <span className="font-hanzi text-sm text-ink-800/45">{secondary}</span>
              )}
            </div>
            <p className="mt-1.5 line-clamp-2 text-sm text-ink-800/60">
              {meaning ||
                (loading
                  ? 'Fetching character data…'
                  : error
                    ? 'No data available for this character.'
                    : 'Stroke data from the Hanzi Writer set.')}
            </p>
            <div className="mt-1.5 flex items-center gap-2 text-[11px] font-medium text-ink-800/45">
              <span>{strokeCount > 0 ? `${strokeCount} strokes` : '—'}</span>
              <span className="h-1 w-1 rounded-full bg-ink-800/20" />
              <span className="font-hanzi">笔顺 · bǐshùn</span>
            </div>
          </div>
        </div>

        <div className="flex flex-row items-center justify-between gap-2 sm:flex-col sm:items-end">
          <StatusBadge tone={status.tone} label={status.label} pulse={status.pulse} />
          <ModeToggle mode={mode} onChange={onModeChange} />
        </div>
      </header>

      <div className="relative mt-5 rounded-[1.55rem] border border-ink-900/10 bg-parchment-50 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_18px_40px_-30px_rgba(60,45,30,0.55)]">
        <CalligraphyCanvas
          data={data}
          mode={mode}
          showGrid={showGrid}
          showGhost={showGhost}
          strokeIndex={anim.strokeIndex}
          progress={anim.progress}
          canvasSize={canvasSize}
        />

        {loading && (
          <div className="absolute inset-2 z-20 flex flex-col items-center justify-center gap-3 rounded-2xl bg-parchment-50/70 backdrop-blur-[2px]">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-vermilion-600/20 border-t-vermilion-600" />
            <p className="text-xs font-medium text-ink-800/55">Fetching stroke order…</p>
          </div>
        )}

        {!loading && error && (
          <div className="absolute inset-2 z-20 flex flex-col items-center justify-center gap-3 rounded-2xl bg-parchment-50/85 px-6 text-center backdrop-blur-[2px]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-red-500/20 bg-red-50 text-red-600">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v5M12 16.5v.5" strokeLinecap="round" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <p className="max-w-xs text-sm text-ink-800/70">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-ink-900 px-4 py-1.5 text-xs font-semibold text-parchment-50 transition hover:bg-ink-800 active:scale-95"
            >
              Try again
            </button>
          </div>
        )}
      </div>

        <StudioControls
          anim={anim}
          strokeCount={strokeCount}
          mode={mode}
          showGrid={showGrid}
          showGhost={showGhost}
          onToggleGrid={onToggleGrid}
          onToggleGhost={onToggleGhost}
          canvasSize={canvasSize}
          onCanvasSizeChange={onCanvasSizeChange}
        />
      </div>
    </section>
  );
}
