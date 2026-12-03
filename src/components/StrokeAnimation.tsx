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
  const [data, setData] = useState<CharacterData | null>(null);
  const [currentStroke, setCurrentStroke] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const charData = strokeData[character];
    if (charData) {
      setData(charData);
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

  // Stroke positions for animation (simplified SVG coordinates)
  const strokePositions = getStrokePositions(character, data.strokes.length);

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

// Helper function to get simplified stroke positions for SVG
function getStrokePositions(character: string, strokeCount: number): string[] {
  // This returns simplified SVG path data based on character
  // In a real implementation, this would come from actual stroke data
  
  const positions: Record<string, string[][]> = {
    我: [
      ['M 20 20 L 80 20'],
      ['M 50 20 L 50 60'],
      ['M 50 20 L 25 45'],
      ['M 50 45 L 75 70'],
      ['M 50 70 L 75 70 L 75 85'],
      ['M 75 85 L 45 85 L 45 105'],
    ],
    中: [
      ['M 20 20 L 80 20'],
      ['M 50 20 L 50 60'],
      ['M 50 20 L 75 45'],
      ['M 50 45 L 75 70'],
    ],
    好: [
      ['M 20 20 L 80 20'],
      ['M 20 35 L 80 35'],
      ['M 50 20 L 50 50'],
      ['M 50 50 L 80 35'],
      ['M 20 50 L 80 50'],
    ],
  };

  const charPositions = positions[character] || [];
  
  // Pad with basic strokes if not enough positions
  while (charPositions.length < strokeCount) {
    charPositions.push(['M 0 0 L 50 0']);
  }
  
  return charPositions.slice(0, strokeCount).map(pos => pos.join(' '));
}