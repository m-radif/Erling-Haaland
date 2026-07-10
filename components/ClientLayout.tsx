"use client";

import React, { useState } from 'react';
import Preloader from './Preloader';
import CustomCursor from './CustomCursor';
import SmoothScroll from './SmoothScroll';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);

  return (
    <>
      {loading && <Preloader onComplete={() => setLoading(false)} />}
      <CustomCursor />
      <SmoothScroll />
      {/* Hide content visually until preloading completes to avoid layout flash */}
      <div className={`transition-opacity duration-700 ${loading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        {children}
      </div>
    </>
  );
}
