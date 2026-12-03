import { useState, useEffect, useRef } from 'react';
import type { CharacterData } from '../data/strokeData';
import { strokeData } from '../data/strokeData';

interface StrokeAnimationProps {
  character: string;
  onComplete?: () => void;
}

const STROKE_COLOR = '#3b82f6';
const CURRENT_STROKE_COLOR = '#ef4444';
const BACKGROUND_COLOR = '#f9fafb';

export function StrokeAnimation({ character, onComplete }: StrokeAnimationProps) {
  // Derive data directly from character prop to avoid set-state-in-effect warning
  const data = strokeData[character] ?? null;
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
        <p className="text-gray-500">Character data not found</p>
      </div>
    );
  }

  // Get stroke positions from character data
  const strokePositions = data.paths 
    ? data.paths.map(path => path.join(' ')) 
    : generateStrokePositions(data);

  return (
    <div className="space-y-6">
      {/* Character Display */}
      <div className="text-center">
        <div className="text-8xl font-bold text-gray-800 mb-2 chinese-text select-none">{data.character}</div>
        <div className="text-xl text-gray-600">{data.pinyin}</div>
        <div className="text-sm text-gray-500 mt-1">{data.meaning}</div>
      </div>

      {/* Stroke Order Visualization */}
      <div 
        className="border-2 rounded-lg p-6 bg-white shadow-sm"
        style={{ backgroundColor: BACKGROUND_COLOR }}
      >
        <div className="relative h-80 flex items-center justify-center">
          {/* Background grid or structure */}
          <svg 
            width="300" 
            height="300" 
            viewBox="0 0 100 100"
            className="absolute inset-0"
          >
            {strokePositions.map((pos, index) => (
              <g key={index}>
                <path
                  d={pos}
                  stroke={index < currentStroke ? STROKE_COLOR : '#e5e7eb'}
                  strokeWidth={index < currentStroke ? 3 : 2}
                  fill="none"
                  strokeLinecap="round"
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
                className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-medium
                  ${index < currentStroke 
                    ? 'bg-blue-500 text-white' 
                    : index === currentStroke && isPlaying
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-gray-200 text-gray-600'
                  }`}
              >
                {stroke.number}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <button
          onClick={handlePlayPause}
          className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
        >
          {isPlaying ? 'Pause' : currentStroke === 0 ? 'Play' : 'Continue'}
        </button>
        <button
          onClick={replay}
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-full hover:bg-gray-300 transition-colors"
        >
          Replay
        </button>
      </div>

      {/* Stroke Count */}
      <div className="text-center">
        <span className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2" />
          </svg>
          <span className="font-medium">Stroke Count: <span className="text-blue-600">{data.strokeCount}</span></span>
        </span>
      </div>
    </div>
  );
}

/**
 * Generate simplified stroke positions for SVG animation
 * Creates basic stroke paths based on stroke count and character complexity
 */
function generateStrokePositions(data: CharacterData): string[] {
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