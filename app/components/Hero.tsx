'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
// import { ArrowUpRight, TrendingUp, Sparkles, Activity } from 'lucide-react';

export function Hero() {
  const container = useRef(null);

  useGSAP(() => {
    // Reveal text
    gsap.fromTo(
      '.hero-text', 
      { y: 40, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: 'power4.out', delay: 0.2 }
    );

  }, { scope: container });

  const handleScrollToDemo = () => {
    document.getElementById('demo-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section ref={container} className="relative min-h-[90vh] flex flex-col items-center justify-center p-6 bg-[#212A1F] overflow-hidden">
      
      <div className="absolute inset-0 pointer-events-none max-w-[1600px] mx-auto w-full h-full z-0">
        
        <div className="absolute top-[25%] md:top-[30%] left-[2%] md:left-[8%] lg:left-[12%] text-[#F9F8F3] opacity-70 md:opacity-90 flex flex-col items-center rotate-[-12deg] scale-75 md:scale-100">
          <svg width="220" height="120" viewBox="0 0 250 150" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-90 overflow-visible">
            {/* The line chart path */}
            <path d="M 10 130 L 50 70 L 90 110 L 150 40 L 190 80 L 240 10" />
            {/* Arrow end for the chart */}
            <path d="M 210 15 L 240 10 L 235 40" strokeLinejoin="round" />
            <text x="5" y="55" fill="currentColor" stroke="none" fontSize="20" fontFamily="var(--font-outfit)" className="font-bold -rotate-6">120/80</text>
            <text x="130" y="20" fill="currentColor" stroke="none" fontSize="20" fontFamily="var(--font-outfit)" className="font-bold -rotate-6">Optimal</text>
          </svg>
        </div>

        <div className="absolute top-[8%] md:top-[12%] left-[50%] md:left-[60%] lg:left-[65%] -translate-x-1/2 md:translate-x-0 text-[#F9F8F3] font-bold text-lg md:text-2xl transform rotate-[15deg] flex items-center gap-2 opacity-80 md:opacity-100">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="overflow-visible">
            {/* Outline Arrow shape pointing up-right */}
            <path d="M 5 35 L 35 5" />
            <path d="M 15 5 L 35 5 L 35 25" />
          </svg>
          <span className="font-heading italic uppercase tracking-widest text-[#F9F8F3]">Health up!</span>
        </div>

        <div className="absolute top-[30%] md:top-[35%] right-[2%] md:right-[8%] lg:right-[12%] text-[#F9F8F3] rotate-[8deg] scale-75 md:scale-100 opacity-70 md:opacity-90">
          <svg width="240" height="140" viewBox="0 0 240 140" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="opacity-90 overflow-visible">
            {/* Dashed Oval */}
            <ellipse cx="125" cy="60" rx="100" ry="40" strokeDasharray="26 16" className="origin-center -rotate-2" />
            
            {/* Callout Tail */}
            <path d="M 55 90 Q 30 120 25 135 Q 55 115 85 98" />
            
            {/* Crown */}
            <path d="M 95 50 L 95 80 L 155 80 L 155 50 L 138 65 L 125 40 L 112 65 Z" className="origin-center rotate-3" />
          </svg>
        </div>

      </div>

      <div className="relative z-10 max-w-4xl mx-auto w-full text-center flex flex-col items-center mt-12 md:mt-24">
        
        <h1 className="hero-text text-[3rem] md:text-[5rem] lg:text-[6rem] font-bold tracking-tighter mb-8 text-[#F9F8F3] leading-[1.2] font-heading z-10">
          Max your health <br className="hidden md:block"/>
          <span className="whitespace-nowrap">
            with a 
            <span className="relative inline-block px-4 py-1 md:py-2 mx-1 md:mx-3 ml-2 md:ml-4">
              <span className="absolute inset-0 bg-[#DF9E8D] transform -rotate-2 rounded-[0.5rem] -z-10" 
                    style={{ clipPath: 'polygon(1% 5%, 98% -2%, 99% 97%, 2% 100%)' }}>
              </span>
              <span className="text-[#2C382A]">personal</span>
            </span>
          </span>
          <span className="relative inline-block px-4 py-1 md:py-2 mx-1 md:mx-3 mt-4 md:mt-2">
            <span className="absolute inset-0 bg-[#839F75] transform rotate-1 rounded-[0.5rem] -z-10" 
                  style={{ clipPath: 'polygon(0% -1%, 100% 2%, 97% 100%, 1% 98%)' }}>
            </span>
            <span className="text-[#F9F8F3]">AI health assistant</span>
          </span>
        </h1>

        <p className="hero-text text-lg md:text-xl font-medium text-[#A5B3A1] max-w-2xl mb-12 px-4 leading-relaxed font-manrope">
          Kenko is a private diagnostic platform that acts on standard vitals, utilizes local ML models, and generates actionable, clinical-grade reports for you.
        </p>

        <div className="relative hero-text flex flex-col items-center group mt-4">
          
          <svg width="280" height="150" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-80 text-[#F9F8F3] -z-10 mt-[-10px]">
            {/* Left Lines */}
            <path d="M 40 75 L 10 80" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:-translate-x-1 transition-transform" />
            <path d="M 50 50 L 25 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:-translate-x-1 group-hover:-translate-y-1 transition-transform" />
            <path d="M 50 100 L 25 115" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:-translate-x-1 group-hover:translate-y-1 transition-transform" />
            {/* Right Lines */}
            <path d="M 240 75 L 270 80" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:translate-x-1 transition-transform" />
            <path d="M 230 50 L 255 35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            <path d="M 230 100 L 255 115" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="transform group-hover:translate-x-1 group-hover:translate-y-1 transition-transform" />
          </svg>

          <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10 w-full justify-center">
            <button 
              onClick={handleScrollToDemo}
              className="bg-[#F9F8F3] text-[#2C382A] px-10 py-4 rounded-full font-bold text-[1.15rem] transition-all font-heading shadow-[0_5px_0_#A5B3A1] active:shadow-[0_1px_0_#A5B3A1] active:translate-y-[4px] min-w-[200px] border-2 border-transparent hover:border-[#F9F8F3]"
            >
              Get started
            </button>
            <a 
              href="/how-it-works"
              className="bg-transparent text-[#F9F8F3] px-8 py-4 rounded-full font-bold text-[1.15rem] transition-all font-heading min-w-[200px] border-2 border-[#F9F8F3] hover:bg-[#F9F8F3]/10"
            >
              How it works
            </a>
          </div>
          <span className="text-[#84957D] text-sm mt-6 font-semibold tracking-wide font-manrope">
            Start diagnosing today
          </span>
        </div>

      </div>
    </section>
  );
}