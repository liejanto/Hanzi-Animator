import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { CharacterData } from '../lib/hanzi';
import { BASELINE, PAD, partialPolyline, SCALE, VIEW } from '../lib/hanzi';

const INK = '#1b1916';
const GUIDE = 'rgba(74, 66, 58, 0.075)';
const GUIDE_PRACTICE = 'rgba(74, 66, 58, 0.14)';
const MASK_WIDTH = 240;

type Mode = 'animation' | 'practice';

export type CanvasSize = 'small' | 'medium' | 'large';

const CANVAS_SIZE_CLASSES: Record<CanvasSize, string> = {
  small: 'max-w-64',
  medium: 'max-w-96',
  large: 'max-w-full',
};

interface CalligraphyCanvasProps {
  data: CharacterData | null;
  mode: Mode;
  showGrid: boolean;
  showGhost: boolean;
  strokeIndex: number;
  progress: number;
  canvasSize: CanvasSize;
}

/** Lazily-created offscreen buffer used to mask the in-progress stroke. */
let offscreen: HTMLCanvasElement | null = null;
function getOffscreen(): HTMLCanvasElement {
  if (!offscreen) {
    offscreen = document.createElement('canvas');
    offscreen.width = VIEW;
    offscreen.height = VIEW;
  }
  return offscreen;
}

function applyDataTransform(ctx: CanvasRenderingContext2D) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(PAD, PAD + BASELINE * SCALE);
  ctx.scale(SCALE, -SCALE);
}

function drawPaper(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, VIEW, VIEW);
  gradient.addColorStop(0, '#FDFBF5');
  gradient.addColorStop(0.55, '#FBF6EC');
  gradient.addColorStop(1, '#F6EFE1');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW, VIEW);
}

function drawGrid(ctx: CanvasRenderingContext2D) {
  const outer = PAD;
  const inner = VIEW - PAD;
  const mid = VIEW / 2;
  const size = inner - outer;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // Outer frame
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(158, 62, 51, 0.3)';
  ctx.strokeRect(outer, outer, size, size);

  // Inner hairline
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(158, 62, 51, 0.16)';
  ctx.strokeRect(outer + 8, outer + 8, size - 16, size - 16);

  // Centre cross
  ctx.strokeStyle = 'rgba(158, 62, 51, 0.2)';
  ctx.beginPath();
  ctx.moveTo(mid, outer);
  ctx.lineTo(mid, inner);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(outer, mid);
  ctx.lineTo(inner, mid);
  ctx.stroke();

  // Diagonals
  ctx.setLineDash([7, 9]);
  ctx.strokeStyle = 'rgba(158, 62, 51, 0.13)';
  ctx.beginPath();
  ctx.moveTo(outer, outer);
  ctx.lineTo(inner, inner);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(inner, outer);
  ctx.lineTo(outer, inner);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function fillStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: string[],
  color: string,
  from = 0,
  to = strokes.length,
) {
  applyDataTransform(ctx);
  ctx.fillStyle = color;
  for (let i = from; i < to; i += 1) {
    if (strokes[i]) ctx.fill(new Path2D(strokes[i]));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function drawCurrentStroke(
  ctx: CanvasRenderingContext2D,
  data: CharacterData,
  index: number,
  progress: number,
) {
  const stroke = data.strokes[index];
  if (!stroke) return;

  const buffer = getOffscreen();
  const bufferCtx = buffer.getContext('2d');
  if (!bufferCtx) return;

  bufferCtx.setTransform(1, 0, 0, 1, 0, 0);
  bufferCtx.clearRect(0, 0, VIEW, VIEW);
  bufferCtx.fillStyle = INK;

  const median = data.medians[index];
  if (!median || median.length < 2) {
    // No usable centreline: reveal the whole stroke once playback starts.
    if (progress > 0.02) {
      applyDataTransform(ctx);
      ctx.fillStyle = INK;
      ctx.fill(new Path2D(stroke));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    return;
  }

  applyDataTransform(bufferCtx);
  bufferCtx.fill(new Path2D(stroke));

  // Keep only the part of the filled outline covered by a thick brush stroke
  // travelling along the median up to the current progress.
  bufferCtx.globalCompositeOperation = 'destination-in';
  bufferCtx.strokeStyle = '#000';
  bufferCtx.fillStyle = '#000';
  bufferCtx.lineWidth = MASK_WIDTH;
  bufferCtx.lineCap = 'round';
  bufferCtx.lineJoin = 'round';

  const points = partialPolyline(median, progress);
  if (points.length >= 2) {
    bufferCtx.beginPath();
    bufferCtx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      bufferCtx.lineTo(points[i][0], points[i][1]);
    }
    bufferCtx.stroke();
  } else {
    const radius = (MASK_WIDTH / 2) * Math.min(1, progress * 6);
    bufferCtx.beginPath();
    bufferCtx.arc(median[0][0], median[0][1], Math.max(radius, 1), 0, Math.PI * 2);
    bufferCtx.fill();
  }

  bufferCtx.globalCompositeOperation = 'source-over';
  bufferCtx.setTransform(1, 0, 0, 1, 0, 0);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(buffer, 0, 0);

  // A small vermilion dot marks the brush tip.
  const tip = points[points.length - 1];
  if (tip) {
    const x = PAD + tip[0] * SCALE;
    const y = PAD + (BASELINE - tip[1]) * SCALE;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(166, 44, 36, 0.5)';
    ctx.fill();
  }
}

export default function CalligraphyCanvas({
  data,
  mode,
  showGrid,
  showGhost,
  strokeIndex,
  progress,
  canvasSize,
}: CalligraphyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, VIEW, VIEW);
    drawPaper(ctx);
    if (showGrid) drawGrid(ctx);

    if (!data) return;

    const count = data.strokeCount;
    const index = Math.min(Math.max(strokeIndex, 0), count);

    if (mode === 'practice') {
      fillStrokes(ctx, data.strokes, GUIDE_PRACTICE);
      return;
    }

    if (showGhost) {
      fillStrokes(ctx, data.strokes, GUIDE);
    }

    if (index > 0) {
      fillStrokes(ctx, data.strokes, INK, 0, index);
    }

    if (index < count && progress > 0) {
      drawCurrentStroke(ctx, data, index, progress);
    }
  }, [data, mode, showGrid, showGhost, strokeIndex, progress]);

  return (
    <div
      className={`relative mx-auto aspect-square w-full overflow-hidden rounded-2xl ${CANVAS_SIZE_CLASSES[canvasSize]}`}
    >
      <canvas
        ref={canvasRef}
        width={VIEW}
        height={VIEW}
        className="absolute inset-0 h-full w-full"
        aria-label={data ? `Stroke order canvas for ${data.character}` : 'Stroke order canvas'}
      />
      <PracticeLayer key={data?.character ?? 'empty'} active={mode === 'practice'} />
      {mode === 'practice' && (
        <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-ink-900/10 bg-parchment-50/85 px-3 py-1 text-[11px] font-medium text-ink-800/70 backdrop-blur">
          Practice · trace the faint strokes
        </div>
      )}
    </div>
  );
}

function PracticeLayer({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);

  const pointFromEvent = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW,
      y: ((event.clientY - rect.top) / rect.height) * VIEW,
    };
  };

  const handleDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      /* synthetic pointers may not be capturable */
    }
    const point = pointFromEvent(event);
    drawingRef.current = true;
    lastRef.current = point;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
    }
    setHasInk(true);
  };

  const handleMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    event.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const point = pointFromEvent(event);
    if (ctx && lastRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastRef.current.x, lastRef.current.y);
      ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    lastRef.current = point;
  };

  const handleUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    lastRef.current = null;
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      /* pointer may already be released */
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, VIEW, VIEW);
    setHasInk(false);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        width={VIEW}
        height={VIEW}
        className={`absolute inset-0 h-full w-full ${
          active ? 'cursor-crosshair touch-none' : 'pointer-events-none'
        }`}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onPointerLeave={handleUp}
      />
      {active && hasInk && (
        <button
          type="button"
          onClick={clear}
          className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-parchment-50/90 px-3 py-1.5 text-xs font-semibold text-ink-800 shadow-sm backdrop-blur transition hover:bg-parchment-100 active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Clear
        </button>
      )}
    </>
  );
}
