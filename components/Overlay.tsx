"use client";

import React, { useEffect, useRef } from 'react';
import { scrollState } from './ScrollState';

interface StatItem {
  label: string;
  value: string;
}

interface RecordItem {
  number: string;
  text: string;
}

interface StageContent {
  index: number;
  type: 'hero' | 'facts' | 'story' | 'stats' | 'closing';
  subheadline: string;
  headline: string;
  tagline?: string;
  body?: string;
  scrollCue?: string;
  facts?: StatItem[];
  stats?: RecordItem[];
  disclaimer?: string;
  cta?: string;
}

const STAGES: StageContent[] = [
  {
    index: 1,
    type: "hero",
    subheadline: "The Norwegian Nightmare",
    headline: "ERLING HAALAND",
    tagline: "Striker for Manchester City & Norway. One of football's most ruthless goal-scorers — and one of its funniest personalities.",
    scrollCue: "Scroll to explore ↓"
  },
  {
    index: 2,
    type: "facts",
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
    type: "story",
    subheadline: "HISTORY / ORIGIN",
    headline: "Born in Leeds, Raised in Bryne",
    body: "Erling Braut Haaland was born on 21 July 2000 in Leeds, England, while his father Alf-Inge Haaland played for Leeds United. At age three, the family moved to Bryne, a small coastal town in Norway — the place Erling now calls home. His mother, Gry Marita Braut, was a Norwegian national heptathlon champion."
  },
  {
    index: 4,
    type: "story",
    subheadline: "CHILDHOOD",
    headline: "A Five-Year-Old Record Breaker",
    body: "Haaland joined his hometown club Bryne's academy at just five years old. That same year, he reportedly set an age-group world record in the standing long jump — 1.63 metres. He also played handball, golf, and athletics as a child."
  },
  {
    index: 5,
    type: "story",
    subheadline: "EARLY CAREER",
    headline: "From Bryne to the Big Stage",
    body: "Haaland made his senior debut for Bryne at 16, moved to Molde in 2017 under manager Ole Gunnar Solskjær, then signed with Red Bull Salzburg in 2019 — where he scored in five straight Champions League matches as a teenager.",
    tagline: "Bryne → Molde → Salzburg"
  },
  {
    index: 6,
    type: "story",
    subheadline: "DORTMUND ERA",
    headline: "Announcing Himself in Germany",
    body: "Joining Borussia Dortmund in January 2020, Haaland scored 27 goals in 28 Bundesliga appearances in 2020-21 alone, won the DFB-Pokal in 2021, and became the youngest player to reach 20 Champions League goals."
  },
  {
    index: 7,
    type: "story",
    subheadline: "MANCHESTER CITY ERA",
    headline: "Rewriting the Record Books",
    body: "Haaland joined Manchester City in 2022 and scored 36 goals in his debut Premier League season — the most ever in one campaign — as City won the treble. In January 2025 he signed a contract extension keeping him at City until 2034."
  },
  {
    index: 8,
    type: "stats",
    subheadline: "STATS & RECORDS",
    headline: "By The Numbers",
    stats: [
      { number: "36", text: "PL goals in a single season" },
      { number: "52", text: "Goals in all comps, one season" },
      { number: "300", text: "Career goals reached at age 24" },
      { number: "3x", text: "Premier League Golden Boot" },
      { number: "42", text: "Goals for Norway (all-time top)" }
    ]
  },
  {
    index: 9,
    type: "story",
    subheadline: "FUNNY MOMENTS",
    headline: "The Goofy Side of a Goal Machine",
    body: "Beneath the ruthless finishing is one of football's most quotable, meme-able personalities — known for deadpan humor and blunt, unfiltered post-match interviews."
  },
  {
    index: 10,
    type: "story",
    subheadline: "WORLD CUP 2026",
    headline: "Norway's Golden Boy Becomes the Internet's Favorite",
    body: "At the 2026 World Cup — Norway's first since 1998 — Haaland scored two late goals to stun Brazil and reach the quarter-finals, taking his tally to seven goals, level with Mbappé and Messi. Off the pitch he went viral for a cowboy-store shopping spree in Dallas and a deadpan prank pretending not to be himself when a fan recognized him.",
    disclaimer: "Some viral clips attributed to Haaland online were later confirmed to be AI-generated fakes — not real footage."
  },
  {
    index: 11,
    type: "closing",
    subheadline: "CLOSING",
    headline: "Still Just Getting Started",
    body: "Norwegian. Ruthless in front of goal. Impossible not to love off it.",
    cta: "Follow the Journey"
  }
];

export default function Overlay({ activeStage }: { activeStage: number }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const currentStage = STAGES[activeStage] || STAGES[0];

  useEffect(() => {
    let animId: number;
    let currentOpacity = 0.0;

    // High-performance requestAnimationFrame style mutator to animate text opacity
    const updateOpacity = () => {
      if (contentRef.current) {
        const p = scrollState.progress;
        const totalStages = 11;
        const rawStage = p * totalStages;
        const stage = Math.min(totalStages - 1, Math.floor(rawStage));
        const t = rawStage - stage; // progress [0.0 - 1.0] inside current stage

        // Smoothing buffer mapping:
        // - t in [0.0 - 0.15]: fade in
        // - t in [0.15 - 0.55]: static at 100% visibility
        // - t in [0.55 - 0.70]: fade out
        // - t in [0.70 - 1.0]: fully transparent (allows layout swapping out-of-sight)
        let targetOpacity = 1.0;
        if (t < 0.15) {
          targetOpacity = t / 0.15;
        } else if (t > 0.55 && t <= 0.70) {
          targetOpacity = 1.0 - (t - 0.55) / 0.15;
        } else if (t > 0.70) {
          targetOpacity = 0.0;
        }

        // Apply a smooth lerped transition
        currentOpacity = currentOpacity + (targetOpacity - currentOpacity) * 0.08;

        contentRef.current.style.opacity = currentOpacity.toFixed(3);
      }
      animId = requestAnimationFrame(updateOpacity);
    };

    animId = requestAnimationFrame(updateOpacity);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-between p-6 md:p-16 pointer-events-none select-none">
      {/* Overlay gradient on all images */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0E14]/85 via-transparent to-[#0A0E14]/65 -z-10 pointer-events-none" />

      {/* Top row: Stage tracking details */}
      <div className="w-full flex justify-between items-center">
        <div className="glass-card px-4 py-1.5 rounded-full text-[10px] md:text-xs uppercase tracking-widest text-brand-sky font-semibold pointer-events-auto">
          <span>ERLING HAALAND TRIBUTE</span>
        </div>
        
        <div className="glass-card px-4 py-1.5 rounded-full text-[10px] md:text-xs uppercase tracking-widest text-brand-gold font-semibold pointer-events-auto font-mono">
          <span>{String(activeStage + 1).padStart(2, '0')} / 11</span>
        </div>
      </div>

      {/* Middle contents: Layout renders based on activeStage content type */}
      <div 
        ref={contentRef}
        className="my-auto flex flex-col items-start max-w-4xl space-y-4 md:space-y-6 pointer-events-auto transition-all duration-300"
      >
        {/* Stage Subhead */}
        <div className="glass-card px-4 py-1.5 rounded-lg text-[10px] md:text-xs font-bold tracking-widest text-brand-sky uppercase">
          {currentStage.subheadline}
        </div>

        {/* Stage Headline */}
        <h1 className="text-4xl md:text-7xl xl:text-8xl font-display uppercase tracking-tight leading-none text-brand-text">
          {currentStage.headline}
        </h1>

        {/* Layout details for Hero/Home */}
        {currentStage.type === 'hero' && currentStage.tagline && (
          <p className="text-brand-muted text-sm md:text-lg max-w-xl leading-relaxed">
            {currentStage.tagline}
          </p>
        )}

        {/* Layout details for Stats Grid */}
        {currentStage.type === 'facts' && currentStage.facts && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 w-full pt-2">
            {currentStage.facts.map((fact, idx) => (
              <div key={idx} className="glass-card p-4 rounded-xl flex flex-col justify-center">
                <span className="text-brand-muted text-[10px] uppercase tracking-wider block mb-1">{fact.label}</span>
                <span className="text-brand-sky text-sm md:text-base font-bold font-mono">{fact.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Layout details for Standard Story */}
        {currentStage.type === 'story' && (
          <div className="space-y-4">
            {currentStage.tagline && (
              <div className="text-brand-gold font-mono text-xs uppercase tracking-widest font-semibold">
                {currentStage.tagline}
              </div>
            )}
            <p className="text-brand-muted text-sm md:text-base max-w-2xl leading-relaxed">
              {currentStage.body}
            </p>
            {currentStage.disclaimer && (
              <p className="text-brand-muted/50 text-[10px] max-w-md italic border-l border-white/10 pl-3 pt-1">
                {currentStage.disclaimer}
              </p>
            )}
          </div>
        )}

        {/* Layout details for Records counts */}
        {currentStage.type === 'stats' && currentStage.stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full pt-2">
            {currentStage.stats.map((stat, idx) => (
              <div key={idx} className="glass-card p-4 rounded-xl flex flex-col justify-between">
                <span className="text-brand-gold text-3xl font-display leading-none mb-2">{stat.number}</span>
                <span className="text-brand-muted text-[10px] leading-tight block">{stat.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Layout details for Closing Page */}
        {currentStage.type === 'closing' && (
          <div className="space-y-6">
            <p className="text-brand-muted text-sm md:text-lg max-w-xl leading-relaxed">
              {currentStage.body}
            </p>
            <button className="glass-card hover:bg-brand-sky/20 border-brand-sky/30 hover:border-brand-sky px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest text-brand-sky transition-all duration-300 cursor-pointer pointer-events-auto">
              {currentStage.cta}
            </button>
          </div>
        )}
      </div>

      {/* Footer row: Scroll cue cues / animated indicators */}
      <div className="w-full flex justify-between items-end">
        {/* Visual glass layout card */}
        <div className="glass-card p-4 rounded-xl max-w-[280px] hidden md:block pointer-events-auto">
          <div className="h-1.5 w-1/3 bg-brand-sky/40 rounded mb-2.5 animate-pulse" />
          <div className="h-2 w-full bg-brand-muted/15 rounded mb-1" />
          <div className="h-2 w-3/4 bg-brand-muted/15 rounded" />
        </div>

        {/* Scroll cue Indicator */}
        {activeStage === 0 && currentStage.scrollCue ? (
          <div className="glass-card flex items-center justify-center px-4 py-2.5 rounded-full pointer-events-auto animate-bounce text-[9px] uppercase tracking-widest text-brand-sky font-bold">
            {currentStage.scrollCue}
          </div>
        ) : (
          <div className="glass-card flex flex-col items-center justify-center p-2.5 rounded-2xl space-y-1.5 pointer-events-auto">
            <span className="text-[8px] uppercase tracking-widest text-brand-muted font-bold">Scroll</span>
            <div className="w-4 h-6 border border-brand-sky/30 rounded-full p-0.5 flex justify-center">
              <div className="w-0.5 h-1 bg-brand-sky rounded-full animate-bounce" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
