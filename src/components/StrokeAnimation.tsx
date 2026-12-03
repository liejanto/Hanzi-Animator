import { useState, useEffect, useRef } from 'react';
import type { CharacterStrokeData } from '../services/strokeApi';

interface StrokeAnimationProps {
  character: string;
  data: CharacterStrokeData | null;
  onComplete?: () => void;
}

export function StrokeAnimation({ character, data, onComplete }: StrokeAnimationProps) {
  const [currentStroke, setCurrentStroke] = useState(0);
  const [strokeProgress, setStrokeProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const prevCharacterRef = useRef<string>(character);
  const lastFrameTimeRef = useRef<number>(0);

  // Speed multiplier
  const speed = 1;

  // Reset stroke when character changes
  useEffect(() => {
    if (prevCharacterRef.current !== character) {
      prevCharacterRef.current = character;
      setCurrentStroke(0);
      setStrokeProgress(0);
      setIsPlaying(false);
    }
  }, [character]);

  // Main animation loop
  const animate = (timestamp: number) => {
    if (!lastFrameTimeRef.current) lastFrameTimeRef.current = timestamp;
    const deltaMs = timestamp - lastFrameTimeRef.current;
    lastFrameTimeRef.current = timestamp;

    if (isPlaying && data && currentStroke < data.strokeCount) {
      const median = data.medians?.[currentStroke];
      if (median) {
        // Calculate total path length
        let totalLength = 0;
        for (let i = 1; i < median.length; i++) {
          const [x1, y1] = median[i - 1];
          const [x2, y2] = median[i];
          totalLength += Math.hypot(x2 - x1, y2 - y1);
        }
        
        const pixelsPerSec = 950 * speed;
        const progress = (pixelsPerSec * (deltaMs / 1000)) / Math.max(totalLength, 1);
        setStrokeProgress(prev => {
          const newProgress = prev + progress;
          if (newProgress >= 1) {
            const excess = newProgress - 1;
            if (currentStroke < data.strokeCount - 1) {
              setCurrentStroke(s => s + 1);
              return excess;
            } else {
              setIsPlaying(false);
              if (onComplete) onComplete();
              return 0;
            }
          }
          return newProgress;
        });
      }
    }

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  // Start/stop animation effect
  useEffect(() => {
    if (isPlaying && data && currentStroke < data.strokeCount) {
      if (!lastFrameTimeRef.current) lastFrameTimeRef.current = 0;
      animationFrameRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, data, currentStroke]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentStroke === 0 && strokeProgress === 0) {
        setIsPlaying(true);
      } else {
        setIsPlaying(true);
      }
    }
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setCurrentStroke(0);
    setStrokeProgress(0);
    setIsPlaying(true);
  };

  if (!data || !data.paths) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-500">Character data not found</p>
      </div>
    );
  }

  const totalStrokes = data.strokeCount;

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
        <div className="border-2 border-slate-700 rounded-2xl p-6 bg-slate-800/30 shadow-xl">
          <div className="relative h-80 w-full flex items-center justify-center overflow-hidden">
            <svg
              width="300"
              height="300"
              viewBox="0 0 1024 1024"
              className="mx-auto"
            >
              {/* Grid lines for reference */}
              <line x1="0" y1="512" x2="1024" y2="512" stroke="#334155" strokeWidth="0.5"/>
              <line x1="512" y1="0" x2="512" y2="1024" stroke="#334155" strokeWidth="0.5"/>
              
              {data.paths.map((path, index) => {
                const isCompleted = index < currentStroke;
                const isCurrent = index === currentStroke && isPlaying;
                const median = data.medians?.[index];
                
                return (
                  <g key={index}>
                    {/* Background path (lighter) */}
                    <path
                      d={path}
                      stroke="#64748b"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isCompleted ? 0.3 : 0.1}
                    />
                    
                    {/* Drawing path */}
                    {isCompleted && median && (
                      <path
                        d={path}
                        stroke="#60a5fa"
                        strokeWidth="3"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                    
                    {/* Animated path - show progress */}
                    {median && (
                      <path
                        d={getPartialPath(path, median, strokeProgress)}
                        stroke={isCurrent ? '#ef4444' : '#60a5fa'}
                        strokeWidth={isCurrent ? 4 : 2.5}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <button
          onClick={handlePlayPause}
          className="px-8 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-500 transition-all duration-200 font-medium shadow-lg"
        >
          {isPlaying ? 'Pause' : currentStroke === 0 && strokeProgress === 0 ? 'Play' : 'Continue'}
        </button>
        <button
          onClick={handleRestart}
          className="px-8 py-3 bg-slate-700 text-slate-200 rounded-2xl hover:bg-slate-600 transition-all duration-200 font-medium shadow-lg"
        >
          Replay
        </button>
      </div>

      {/* Stroke Counter */}
      <div className="text-center">
        <span className="inline-flex items-center gap-3 px-5 py-3 bg-slate-800/50 rounded-2xl border border-slate-700">
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6l4 2"/>
          </svg>
          <span className="font-medium">
            Stroke: <span className="text-indigo-300 font-bold text-2xl chinese-text">
              {currentStroke + Math.min(1, Math.floor(strokeProgress * 10))}/{totalStrokes}
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}

/**
 * Get a partial path based on progress (0-1)
 */
function getPartialPath(fullPath: string, medians: number[][], progress: number): string {
  if (progress <= 0) return '';
  if (progress >= 1) return fullPath;
  
  // Calculate total path length and find partial path
  let totalLength = 0;
  const segments: Array<{ p1: number[], p2: number[], len: number }> = [];
  
  for (let i = 0; i < medians.length - 1; i++) {
    const [x1, y1] = medians[i];
    const [x2, y2] = medians[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    segments.push({ p1: [x1, y1], p2: [x2, y2], len });
    totalLength += len;
  }
  
  if (segments.length === 0) return fullPath;
  
  const targetLength = totalLength * progress;
  let currentLen = 0;
  
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (currentLen + seg.len >= targetLength) {
      const ratio = (targetLength - currentLen) / seg.len;
      const x = seg.p1[0] + (seg.p2[0] - seg.p1[0]) * ratio;
      const y = seg.p1[1] + (seg.p2[1] - seg.p1[1]) * ratio;
      // Return path up to this point
      const points = medians.slice(0, i + 1);
      const lastPoint = [x, y] as number[];
      return `M ${points[0][0]} ${points[0][1]} L ${lastPoint[0]} ${lastPoint[1]}`;
    }
    currentLen += seg.len;
  }
  
  return fullPath;
}

export default StrokeAnimation;