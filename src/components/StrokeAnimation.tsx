import { useState, useEffect, useRef } from 'react';
import type { CharacterStrokeData } from '../services/strokeApi';

interface StrokeAnimationProps {
  character: string;
  data: CharacterStrokeData | null;
  onComplete?: () => void;
}

const STROKE_COLOR = '#3b82f6';
const CURRENT_STROKE_COLOR = '#ef4444';
const BACKGROUND_COLOR = '#1e293b';

export function StrokeAnimation({ character, data, onComplete }: StrokeAnimationProps) {
  const [currentStroke, setCurrentStroke] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevCharacterRef = useRef<string>(character);

  // Reset stroke when character changes - derived state, not side effect
  useEffect(() => {
    if (prevCharacterRef.current !== character) {
      prevCharacterRef.current = character;
      setCurrentStroke(0);
    }
  }, [character]);

  const startAnimation = () => {
    if (!data) return;

    setCurrentStroke(0);
    setIsPlaying(true);

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setCurrentStroke(prev => {
        if (prev < data.strokes.length - 1) {
          return prev + 1;
        } else {
          clearInterval(timerRef.current!);
          setIsPlaying(false);
          if (onComplete) onComplete();
          return prev;
        }
      });
    }, 800);
  };

  const stopAnimation = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopAnimation();
    } else {
      if (currentStroke === 0) {
        startAnimation();
      } else {
        setIsPlaying(true);
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        timerRef.current = setInterval(() => {
          setCurrentStroke(prev => {
            if (prev < data!.strokes.length - 1) {
              return prev + 1;
            } else {
              clearInterval(timerRef.current!);
              setIsPlaying(false);
              if (onComplete) onComplete();
              return prev;
            }
          });
        }, 800);
      }
    }
  };

  const replay = () => {
    stopAnimation();
    setCurrentStroke(0);
  };

  if (!data) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-500">Character data not found</p>
      </div>
    );
  }

  // Get stroke positions from character data
  const strokePositions = data.paths
    ? data.paths.map(path => typeof path === 'string' ? path : path.join(' '))
    : generateStrokePositions(data);

  // Debug logging
  console.log('Character:', character);
  console.log('Stroke count:', data.strokeCount);
  console.log('Paths array:', data.paths);
  console.log('Generated positions:', strokePositions);

  return (
    <div className="space-y-6">
      {/* Character Display */}
      <div className="text-center">
        <div className="text-8xl font-bold text-white mb-3 chinese-text select-none drop-shadow-lg">{data.character}</div>
        <div className="text-2xl text-indigo-300 mb-1">{data.pinyin}</div>
        <div className="text-slate-400 text-sm mt-1">{data.meaning}</div>
      </div>

      {/* Stroke Order Visualization */}
      <div className="relative">
        <div
          className="border-2 border-slate-700 rounded-2xl p-6 bg-slate-800/30 shadow-xl"
          style={{ backgroundColor: BACKGROUND_COLOR }}
        >
          <div className="relative h-80 w-full flex items-center justify-center overflow-hidden">
            {/* Debug info */}
            <div className="absolute top-2 left-2 text-xs text-slate-500 z-10">
              Strokes: {strokePositions.length}
            </div>
            
            {/* Background grid or structure */}
            <svg
              width="300"
              height="300"
              viewBox="0 0 100 100"
              className="absolute inset-0 mx-auto"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Grid lines for reference */}
              <line x1="0" y1="50" x2="100" y2="50" stroke="#1e293b" strokeWidth="1"/>
              <line x1="50" y1="0" x2="50" y2="100" stroke="#1e293b" strokeWidth="1"/>
              
              {strokePositions.map((pos, index) => (
                <g key={index}>
                  <path
                    d={pos}
                    stroke={index < currentStroke ? STROKE_COLOR : '#475569'}
                    strokeWidth={index < currentStroke ? 3 : 2}
                    fill="none"
                    strokeLinecap="round"
                    className={index < currentStroke ? 'opacity-100' : 'opacity-40'}
                  />
                  {index === currentStroke && isPlaying && (
                    <path
                      d={pos}
                      stroke={CURRENT_STROKE_COLOR}
                      strokeWidth={3}
                      fill="none"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              ))}
            </svg>

            {/* Stroke indicators */}
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex flex-wrap gap-2 justify-center">
              {data.strokes.map((stroke, index) => (
                <span
                  key={index}
                  className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold
                    ${index < currentStroke
                      ? 'bg-indigo-500 text-white shadow-lg'
                      : index === currentStroke && isPlaying
                        ? 'bg-red-500 text-white animate-pulse shadow-lg'
                        : 'bg-slate-600 text-slate-300'
                    }`}
                >
                  {stroke.number}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <button
          onClick={handlePlayPause}
          className="px-8 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 transition-all duration-200 font-medium shadow-lg hover:shadow-indigo-500/20"
        >
          {isPlaying ? 'Pause' : currentStroke === 0 ? 'Play' : 'Continue'}
        </button>
        <button
          onClick={replay}
          className="px-8 py-3 bg-slate-700 text-slate-200 rounded-2xl hover:bg-slate-600 transition-all duration-200 font-medium shadow-lg hover:shadow-slate-500/20"
        >
          Replay
        </button>
      </div>

      {/* Stroke Count */}
      <div className="text-center">
        <span className="inline-flex items-center gap-3 px-5 py-3 bg-slate-800/50 rounded-2xl border border-slate-700">
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
          </svg>
          <span className="font-medium">Stroke Count: <span className="text-indigo-300 font-bold text-2xl chinese-text">{data.strokeCount}</span></span>
        </span>
      </div>
    </div>
  );
}

/**
 * Generate simplified stroke positions for SVG animation
 * Creates basic stroke paths based on stroke count and character complexity
 */
function generateStrokePositions(data: CharacterStrokeData): string[] {
  const positions: string[] = [];
  const { strokeCount } = data;

  // Calculate grid dimensions based on stroke count
  const cols = Math.min(4, strokeCount);

  // Generate positions for each stroke
  for (let i = 0; i < strokeCount; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;

    const startX = 15 + col * 25;
    const startY = 15 + row * 25;
    const endX = startX + 30;
    const endY = startY;

    positions.push(`M ${startX} ${startY} L ${endX} ${endY}`);
  }

  return positions;
}

export default StrokeAnimation;