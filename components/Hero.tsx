"use client";

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Scene from './Scene';
import Overlay from './Overlay';
import { scrollState } from './ScrollState';

// Define stages list content for the prefers-reduced-motion layout fallback
const STAGES = [
  {
    index: 1,
    subheadline: "The Norwegian Nightmare",
    headline: "ERLING HAALAND",
    body: "Striker for Manchester City & Norway. One of football's most ruthless goal-scorers — and one of its funniest personalities."
  },
  {
    index: 2,
    subheadline: "Erling Braut Haaland",
    headline: "QUICK FACTS",
    facts: [
      { label: "Born", value: "21 July 2000" },
      { label: "Position", value: "Striker" },
      { label: "Height", value: "195 cm" },
      { label: "Club", value: "Manchester City" },
      { label: "Country", value: "Norway" }
    ]
  },
  {
    index: 3,
    subheadline: "HISTORY / ORIGIN",
    headline: "Born in Leeds, Raised in Bryne",
    body: "Erling Braut Haaland was born on 21 July 2000 in Leeds, England, while his father Alf-Inge Haaland played for Leeds United. At age three, the family moved to Bryne, a small coastal town in Norway — the place Erling now calls home. His mother, Gry Marita Braut, was a Norwegian national heptathlon champion."
  },
  {
    index: 4,
    subheadline: "CHILDHOOD",
    headline: "A Five-Year-Old Record Breaker",
    body: "Haaland joined his hometown club Bryne's academy at just five years old. That same year, he reportedly set an age-group world record in the standing long jump — 1.63 metres. He also played handball, golf, and athletics as a child."
  },
  {
    index: 5,
    subheadline: "EARLY CAREER",
    headline: "From Bryne to the Big Stage",
    body: "Haaland made his senior debut for Bryne at 16, moved to Molde in 2017 under manager Ole Gunnar Solskjær, then signed with Red Bull Salzburg in 2019 — where he scored in five straight Champions League matches as a teenager. (Bryne → Molde → Salzburg)"
  },
  {
    index: 6,
    subheadline: "DORTMUND ERA",
    headline: "Announcing Himself in Germany",
    body: "Joining Borussia Dortmund in January 2020, Haaland scored 27 goals in 28 Bundesliga appearances in 2020-21 alone, won the DFB-Pokal in 2021, and became the youngest player to reach 20 Champions League goals."
  },
  {
    index: 7,
    subheadline: "MANCHESTER CITY ERA",
    headline: "Rewriting the Record Books",
    body: "Haaland joined Manchester City in 2022 and scored 36 goals in his debut Premier League season — the most ever in one campaign — as City won the treble. In January 2025 he signed a contract extension keeping him at City until 2034."
  },
  {
    index: 8,
    subheadline: "STATS & RECORDS",
    headline: "By The Numbers",
    stats: [
      { number: "36", text: "PL goals in a single season" },
      { number: "52", text: "Goals in all comps, one season" },
      { number: "300", text: "Career goals reached at age 24" },
      { number: "3x", text: "Premier League Golden Boot" },
      { number: "42", text: "Goals for Norway (all-time top scorer)" }
    ]
  },
  {
    index: 9,
    subheadline: "FUNNY MOMENTS",
    headline: "The Goofy Side of a Goal Machine",
    body: "Beneath the ruthless finishing is one of football's most quotable, meme-able personalities — known for deadpan humor and blunt, unfiltered post-match interviews."
  },
  {
    index: 10,
    subheadline: "WORLD CUP 2026",
    headline: "Norway's Golden Boy Becomes the Internet's Favorite",
    body: "At the 2026 World Cup — Norway's first since 1998 — Haaland scored two late goals to stun Brazil and reach the quarter-finals, taking his tally to seven goals, level with Mbappé and Messi. Off the pitch he went viral for a cowboy-store shopping spree in Dallas and a deadpan prank pretending not to be himself when a fan recognized him. (Some viral clips attributed to Haaland online were later confirmed to be AI-generated fakes — not real footage.)"
  },
  {
    index: 11,
    subheadline: "CLOSING",
    headline: "Still Just Getting Started",
    body: "Norwegian. Ruthless in front of goal. Impossible not to love off it."
  }
];

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  
  const [activeStage, setActiveStage] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Detect mobile viewport
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Detect prefers-reduced-motion
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    checkMobile();

    const handleResize = () => checkMobile();
    const handleMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    // Register GSAP ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    let lastStage = -1;

    // Create the ScrollTrigger pinning instance
    const pinTrigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "bottom bottom",
      pin: heroRef.current,
      pinSpacing: false,
      scrub: true,
      onUpdate: (self) => {
        const progress = self.progress; // 0.0 - 1.0
        const velocity = self.getVelocity(); // scroll speed

        // Write to mutable global state for 60fps WebGL updates
        scrollState.progress = progress;
        // Normalize scroll velocity for chromatic aberration
        scrollState.velocity = Math.min(10, Math.max(-10, velocity * 0.0008));

        // Sync the horizontal progress bar width
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        // Low-frequency boundary check for HTML Overlay content swap
        const totalStages = 11;
        const currentStageIdx = Math.min(totalStages - 1, Math.floor(progress * totalStages));
        scrollState.activeStage = currentStageIdx;

        if (currentStageIdx !== lastStage) {
          lastStage = currentStageIdx;
          setActiveStage(currentStageIdx);
        }
      },
    });

    return () => {
      pinTrigger.kill();
    };
  }, [reducedMotion]);

  // Reduced motion accessible layout fallback
  if (reducedMotion) {
    return (
      <div className="w-full bg-[#0A0E14] text-[#F4F6F8] p-6 md:p-16 space-y-16 selection:bg-brand-sky/30">
        {/* Static Header with First Image */}
        <div className="relative h-[50vh] md:h-[70vh] w-full rounded-2xl overflow-hidden shadow-2xl">
          <img src="/image/1.jpg" alt="Erling Haaland" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E14] via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8">
            <span className="text-brand-sky text-xs uppercase tracking-widest font-bold block mb-1">TRIBUTE COLLECTION</span>
            <h1 className="text-4xl md:text-6xl font-display uppercase tracking-tight">ERLING HAALAND</h1>
          </div>
        </div>

        {/* All Stages Displayed in Normal Document Flow */}
        <div className="max-w-4xl mx-auto space-y-12">
          {STAGES.map((stage) => (
            <div key={stage.index} className="glass-card p-6 md:p-8 rounded-2xl space-y-4">
              <span className="text-brand-sky text-[10px] md:text-xs uppercase tracking-widest font-bold block font-mono">
                {String(stage.index).padStart(2, '0')} / {stage.subheadline}
              </span>
              <h2 className="text-2xl md:text-4xl font-display text-[#F4F6F8] uppercase tracking-tight">
                {stage.headline}
              </h2>
              
              {stage.facts && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2">
                  {stage.facts.map((f, i) => (
                    <div key={i} className="bg-[#141922] p-4 rounded-xl border border-white/5">
                      <span className="text-brand-muted text-[10px] uppercase block mb-1">{f.label}</span>
                      <span className="text-brand-sky text-xs md:text-sm font-bold font-mono">{f.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {stage.body && (
                <p className="text-brand-muted text-sm md:text-base leading-relaxed">
                  {stage.body}
                </p>
              )}

              {stage.stats && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 pt-2">
                  {stage.stats.map((s, i) => (
                    <div key={i} className="bg-[#141922] p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                      <span className="text-brand-gold text-2xl font-display mb-1">{s.number}</span>
                      <span className="text-brand-muted text-[9px] leading-tight">{s.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-[1100vh] w-full bg-brand-bg select-none">
      {/* Overall scroll progress indicator bar */}
      <div 
        ref={progressBarRef}
        className="fixed top-0 left-0 h-[3px] bg-brand-sky z-50 w-full origin-left transform scale-x-0" 
      />

      {/* GPU Accelerated Tiled CSS SVG Noise Film Grain Overlay */}
      <div 
        className="fixed inset-0 pointer-events-none z-40 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />

      {/* Pinned frame containing canvas + overlays */}
      <div ref={heroRef} className="relative h-screen w-full overflow-hidden">
        {/* R3F 3D Canvas Scene */}
        <Scene isMobile={isMobile} />

        {/* HTML Content Overlay */}
        <Overlay activeStage={activeStage} />
      </div>
    </div>
  );
}
