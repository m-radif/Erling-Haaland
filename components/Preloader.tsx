"use client";

import React, { useEffect, useState } from 'react';
import gsap from 'gsap';

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const images = Array.from({ length: 11 }, (_, i) => `/image/${i + 1}.jpg`);
    let loadedCount = 0;

    const handleImageLoad = () => {
      loadedCount++;
      const currentProgress = Math.round((loadedCount / images.length) * 100);
      setProgress(currentProgress);

      if (loadedCount === images.length) {
        // Delay slightly for visual comfort at 100%
        setTimeout(() => {
          gsap.to("#preloader-panel", {
            y: "-100%",
            duration: 1.0,
            ease: "power4.inOut",
            onComplete: () => {
              onComplete();
            }
          });
        }, 400);
      }
    };

    images.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.complete) {
        handleImageLoad();
      } else {
        img.onload = handleImageLoad;
        img.onerror = handleImageLoad; // Fallback to avoid blocking on load failure
      }
    });
  }, [onComplete]);

  return (
    <div
      id="preloader-panel"
      className="fixed inset-0 bg-[#0A0E14] z-[9999] flex flex-col items-center justify-center select-none"
    >
      <div className="flex flex-col items-center space-y-6">
        {/* Sky blue monogram letter */}
        <h1 className="text-8xl font-display text-brand-sky tracking-widest animate-pulse select-none">H</h1>
        
        {/* Progress Bar Container */}
        <div className="w-64 h-[2px] bg-brand-surface rounded-full overflow-hidden relative">
          <div
            className="absolute top-0 left-0 h-full bg-brand-sky transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Loading percentage text */}
        <span className="text-brand-muted text-xs uppercase tracking-widest font-mono">
          Loading {progress}%
        </span>
      </div>
    </div>
  );
}
