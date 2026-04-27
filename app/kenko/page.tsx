'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function KenkoBrandPage() {
  const container = useRef(null);

  useGSAP(() => {
    const tl = gsap.timeline();

    // Reset initial states just in case
    gsap.set('.brand-letter', { y: 150, opacity: 0, rotateX: -45 });
    gsap.set('.brand-subtitle', { y: 20, opacity: 0 });
    gsap.set('.brand-badge', { scale: 0, opacity: 0 });
    gsap.set('.brand-btn', { y: 20, opacity: 0 });
    gsap.set('.abstract-shape', { opacity: 0, scale: 0.8 });

    // SVG shape reveal
    tl.to('.abstract-shape', {
      opacity: 0.15,
      scale: 1,
      duration: 1.5,
      stagger: 0.2,
      ease: 'power3.out',
    });

    // Staggered letters for KENKO
    tl.to('.brand-letter', {
      y: 0,
      opacity: 1,
      rotateX: 0,
      duration: 1.2,
      stagger: 0.1,
      ease: 'expo.out',
    }, "-=1.2");

    // Badge reveal (the "AI" part)
    tl.to('.brand-badge', {
      scale: 1,
      opacity: 1,
      duration: 0.8,
      ease: 'back.out(1.7)',
    }, "-=0.8");

    // Subtitle reveal
    tl.to('.brand-subtitle', {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
    }, "-=0.6");

    // Button reveal
    tl.to('.brand-btn', {
      y: 0,
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out',
    }, "-=0.6");

    // Continuous floating animations for abstract shapes
    gsap.to('.shape-1', {
      y: -30,
      rotation: 15,
      duration: 4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    gsap.to('.shape-2', {
      y: 20,
      rotation: -10,
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    gsap.to('.shape-3', {
      x: 20,
      y: -20,
      rotation: 45,
      duration: 6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

  }, { scope: container });

  const kenkoText = "KENKO".split("");

  return (
    <main ref={container} className="relative min-h-screen bg-[#212A1F] text-[#F9F8F3] overflow-hidden flex flex-col items-center justify-center font-manrope selection:bg-[#839F75] selection:text-[#F9F8F3]">
      
      {/* Decorative Abstract Background Shapes */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
        <svg className="shape-1 abstract-shape absolute top-[15%] left-[20%] w-64 h-64 text-[#839F75] origin-center" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="50" cy="50" r="40" strokeDasharray="4 8" strokeLinecap="round" />
        </svg>
        <svg className="shape-2 abstract-shape absolute bottom-[10%] right-[15%] w-96 h-96 text-[#DF9E8D] origin-center" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M10,90 Q50,10 90,90" />
          <path d="M20,90 Q50,30 80,90" />
        </svg>
        <svg className="shape-3 abstract-shape absolute top-[40%] right-[25%] w-48 h-48 text-[#A5B3A1] origin-center" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="20" y="20" width="60" height="60" rx="10" transform="rotate(25 50 50)" />
        </svg>
      </div>

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        
        {/* Main Brand Name */}
        <div className="flex items-center justify-center gap-2 md:gap-4 perspective-1000 mb-4">
          <div className="flex overflow-hidden pb-4">
            {kenkoText.map((letter, i) => (
              <span 
                key={i} 
                className="brand-letter inline-block text-[5rem] md:text-[9rem] lg:text-[12rem] font-bold font-heading leading-none tracking-tighter"
              >
                {letter}
              </span>
            ))}
          </div>
          
          <div className="brand-badge bg-[#DF9E8D] text-[#212A1F] rounded-full w-20 h-20 md:w-32 md:h-32 lg:w-40 lg:h-40 flex items-center justify-center shrink-0 shadow-[8px_8px_0_#DF9E8D40] -translate-y-4 md:-translate-y-8">
            <span className="font-heading font-black text-3xl md:text-5xl lg:text-7xl tracking-tighter">AI</span>
            {/* <Sparkles className="absolute top-2 right-2 text-[#2C382A] w-5 h-5 md:w-8 md:h-8" /> */}
          </div>
        </div>

        {/* Subtitle */}
        <p className="brand-subtitle text-xl md:text-3xl font-medium text-[#A5B3A1] max-w-2xl mt-4 mb-12 tracking-wide">
          Proactive metabolic & cardiovascular intelligence, engineered for human action.
        </p>

        {/* CTA Button */}
        <Link 
          href="/" 
          className="brand-btn group relative inline-flex items-center justify-center gap-3 bg-[#839F75] text-[#F9F8F3] px-8 py-4 rounded-full font-bold uppercase tracking-widest text-sm overflow-hidden transition-transform hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_#839F75]"
        >
          <span className="relative z-10 flex items-center gap-2">
            Enter the Engine <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </span>
          <div className="absolute inset-0 bg-[#A5B3A1] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
        </Link>

      </div>
      
    </main>
  );
}