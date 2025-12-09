import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface CompareSliderProps {
  original: string;
  processed: string;
}

export const CompareSlider: React.FC<CompareSliderProps> = ({ original, processed }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
      const percent = (x / rect.width) * 100;
      setSliderPosition(percent);
    }
  }, []);

  useEffect(() => {
    const onMouseUp = () => setIsDragging(false);
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) handleMove(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging) handleMove(e.touches[0].clientX);
    };

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, [isDragging, handleMove]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none overflow-hidden cursor-crosshair group touch-none"
      onMouseDown={(e) => {
          setIsDragging(true);
          handleMove(e.clientX);
      }}
      onTouchStart={(e) => {
          setIsDragging(true);
          handleMove(e.touches[0].clientX);
      }}
    >
      {/* Before Image (Bottom Layer) */}
      <img
        src={original}
        alt="Original"
        className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none select-none"
        draggable={false}
      />

      {/* After Image (Top Layer) - Clipped */}
      <div
        className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none select-none"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <img
          src={processed}
          alt="Processed"
          className="w-full h-full object-contain"
          draggable={false}
        />
      </div>

      {/* Slider Handle */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-white/50 backdrop-blur-md z-20 pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.5)] flex items-center justify-center text-gray-800 border border-gray-200">
          <ChevronsLeftRight className="w-5 h-5" />
        </div>
      </div>

       {/* Labels */}
       <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-bold pointer-events-none border border-white/10">
          BEFORE
       </div>
       <div className="absolute bottom-4 right-4 bg-purple-600/90 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-bold pointer-events-none border border-white/10">
          AFTER
       </div>
    </div>
  );
};
