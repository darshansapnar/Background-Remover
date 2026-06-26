'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface BeforeAfterSliderProps {
  originalSrc?: string;
  processedSrc?: string;
}

export default function BeforeAfterSlider({
  originalSrc,
  processedSrc,
}: BeforeAfterSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fallback to stock demo images if not provided
  const originalImage = originalSrc || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80';
  const transparentImage = processedSrc || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1000&auto=format&fit=crop&q=80';


  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      setSliderPosition((prev) => Math.max(0, prev - 2));
    } else if (e.key === 'ArrowRight') {
      setSliderPosition((prev) => Math.min(100, prev + 2));
    }
  };

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="slider"
      aria-label="Before and after image comparison slider. Use left and right arrow keys to adjust slide percentage."
      aria-valuenow={Math.round(sliderPosition)}
      aria-valuemin={0}
      aria-valuemax={100}
      onKeyDown={handleKeyDown}
      className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-800 shadow-2xl shadow-indigo-500/10 select-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-indigo-500"
      onMouseDown={() => setIsDragging(true)}
      onTouchStart={() => setIsDragging(true)}
    >
      {/* Background (Processed - Checkerboard background) */}
      <div className="absolute inset-0 bg-checkerboard w-full h-full flex items-center justify-center">
        {/* Transparent Image Layer */}
        <div 
          className="relative w-full h-full"
          style={{
            clipPath: `inset(0 0 0 ${sliderPosition}%)`,
          }}
        >
          {/* We simulate the isolated cutout using a CSS mask/filter that masks the background, 
              or in this case, we use a nice styled filter to show the transparency effect on the right */}
          <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-[1px] mix-blend-overlay z-10 pointer-events-none" />
          <Image
            src={transparentImage}
            alt="Processed transparent"
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover object-center select-none"
            style={{
              filter: 'drop-shadow(0 20px 30px rgba(0, 0, 0, 0.5))',
            }}
          />
        </div>
      </div>

      {/* Foreground (Original Image - Clipped on the left of slider) */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden"
        style={{
          clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`,
        }}
      >
        <Image
          src={originalImage}
          alt="Original photo"
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1200px"
          className="object-cover object-center select-none"
        />
      </div>

      {/* Slide Bar */}
      <div
        className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-20 shadow-[0_0_10px_rgba(255,255,255,0.8)]"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Drag Handle button */}
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 bg-white dark:bg-slate-900 border-2 border-indigo-500 rounded-full flex items-center justify-center shadow-lg pointer-events-none">
          <svg
            className="w-5 h-5 text-indigo-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-4 4 4 4m8-8l4 4-4 4" />
          </svg>
        </div>
      </div>

      {/* Interactive Labels */}
      <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur px-3 py-1 rounded-md text-xs font-semibold text-slate-300 border border-slate-800 pointer-events-none z-30">
        Original Photo
      </div>
      <div className="absolute bottom-4 right-4 bg-indigo-600/90 backdrop-blur px-3 py-1 rounded-md text-xs font-semibold text-white pointer-events-none z-30">
        Background Removed
      </div>
    </div>
  );
}
