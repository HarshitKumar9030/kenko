/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { jsPDF } from 'jspdf';

function getRiskLevel(risk: number) {
  if (risk < 40) return { label: 'Low', bg: 'bg-[#E8EFE5]', text: 'text-[#6D8D70]', shadow: 'shadow-[#6D8D70]', color: 'green' };
  if (risk < 70) return { label: 'Moderate', bg: 'bg-[#FFF3E0]', text: 'text-[#D4A373]', shadow: 'shadow-[#D4A373]', color: 'yellow' };
  return { label: 'Elevated', bg: 'bg-[#FEECE8]', text: 'text-[#D48978]', shadow: 'shadow-[#D48978]', color: 'red' };
}

function normalizeContribution(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  const asPercent = raw <= 1 ? raw * 100 : raw;
  return Math.max(0, Math.round(asPercent));
}

function formatGlucoseContext(context: unknown): string {
  const value = String(context || 'unknown').toLowerCase();
  if (value === 'fasting') return 'Fasting sample';
  if (value === 'random') return 'Random sample';
  return 'Unknown sample type';
}

export function ResultsDisplay({ result }: { result: any }) {
  const container = useRef<HTMLDivElement>(null);

  // Simulator State
  const initialSleep = result?.input_snapshot?.sleep_hours || 6;
  const initialActivity = result?.input_snapshot?.activity_level || 0.3;
  const [simSleep, setSimSleep] = useState(initialSleep);
  const [simActivity, setSimActivity] = useState(initialActivity);
  const [showDownloadPopup, setShowDownloadPopup] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Sync state if result changes (e.g. new prediction)
  const [prevResult, setPrevResult] = useState(result);
  if (result !== prevResult) {
    setPrevResult(result);
    setSimSleep(result?.input_snapshot?.sleep_hours || 6);
    setSimActivity(result?.input_snapshot?.activity_level || 0.3);
  }

  const downloadJSON = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      ...result,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `kenko-results-${Date.now()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setShowDownloadPopup(false);
  };

  const downloadPDF = async () => {
    setIsDownloading(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12;
      const maxLineWidth = pageWidth - margin * 2;
      let cursorY = margin;

      const writeBlock = (title: string, value: string) => {
        const headingGap = 6;
        const blockGap = 4;
        const lineHeight = 5;

        if (cursorY + 18 > pageHeight - margin) {
          pdf.addPage();
          cursorY = margin;
        }

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text(title, margin, cursorY);
        cursorY += headingGap;

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        const lines = pdf.splitTextToSize(value || '-', maxLineWidth);

        for (const line of lines) {
          if (cursorY + lineHeight > pageHeight - margin) {
            pdf.addPage();
            cursorY = margin;
          }
          pdf.text(line, margin, cursorY);
          cursorY += lineHeight;
        }

        cursorY += blockGap;
      };

      const tests = Array.isArray(result.suggested_tests)
        ? result.suggested_tests
            .map((item: any) => {
              if (typeof item === 'string') return item;
              if (item && typeof item.test === 'string') return item.test;
              return JSON.stringify(item);
            })
            .join('; ')
        : '-';

      const actions = Array.isArray(result.recommended_actions)
        ? result.recommended_actions
            .map((item: any) => {
              if (typeof item === 'string') return item;
              if (item && typeof item.action === 'string') return item.action;
              return JSON.stringify(item);
            })
            .join('; ')
        : '-';

      writeBlock('Kenko Health Intelligence Report', `Generated at: ${new Date().toISOString()}`);
      writeBlock('Phenotype Signature', String(result.phenotype_signature || '-').replace(/_/g, ' '));
      writeBlock('Overall Risk', `${Math.round((Number(result.overall_risk) || 0) * 100)}% (${String(result.risk_band || '-').replace(/_/g, ' ')})`);
      writeBlock('Glucose Context', `${formatGlucoseContext(result?.input_snapshot?.glucose_context)} (${Number(result?.input_snapshot?.glucose ?? 0)} mg/dL)`);
      writeBlock('Metabolic Risk', `${Math.round((Number(result.metabolic_risk) || 0) * 100)}%`);
      writeBlock('Estimated Cardio Risk (Behavioral Factors)', `${Math.round((Number(result.cardio_risk) || 0) * 100)}%`);
      writeBlock('Nutritional Deficiency Risk', `${Math.round((Number(result.nutritional_deficiency_risk) || 0) * 100)}%`);
      writeBlock('AI Health Intelligence Summary', String(result.geminiInsight || '-'));
      writeBlock('Suggested Tests', tests);
      writeBlock('Recommended Actions', actions);

      pdf.save(`kenko-report-${Date.now()}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF', err);
    }
    setIsDownloading(false);
    setShowDownloadPopup(false);
  };

  useGSAP(() => {
    if (result) {
      gsap.fromTo(
        '.result-anim', 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out' }
      );
      // Reveal factors specifically
      gsap.fromTo(
        '.factor-anim',
        { scale: 0.8, opacity: 0, rotate: -5 },
        { scale: 1, opacity: 1, rotate: 0, duration: 0.6, stagger: 0.1, delay: 0.4, ease: 'back.out(2)' }
      );

      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 50);
    }
  }, [result]);

  if (!result) return null;

  const originalMetabolicRisk = Math.round((result.metabolic_risk || 0) * 100);
  const originalCardioRisk = Math.round((result.cardio_risk || 0) * 100);
  const glucoseContextLabel = formatGlucoseContext(result?.input_snapshot?.glucose_context);
  const glucoseContextNote = String(result?.glucose_context_note || '');

  const metLevel = getRiskLevel(originalMetabolicRisk);
  const cardLevel = getRiskLevel(originalCardioRisk);

  // Normalize factor breakdown from Python (preferred), then fall back to top_factors.
  const topFactorsRaw = result.factor_breakdown ?? result.top_factors;
  let factorEntries: Array<{ name: string; contrib: number }> = [];

  if (Array.isArray(topFactorsRaw)) {
    factorEntries = topFactorsRaw
      .map((item: any) => {
        const name = (typeof item === 'string'
          ? item
          : String(item?.factor || item?.name || item?.feature || 'factor')).replace(/_/g, ' ');
        const raw = Number(item?.contribution ?? item?.score ?? item?.value ?? 0);
        const contrib = normalizeContribution(raw);
        return { name, contrib };
      })
      .filter((item) => Number.isFinite(item.contrib) && item.contrib > 0)
      .sort((a, b) => b.contrib - a.contrib)
      .slice(0, 3);
  } else if (topFactorsRaw && typeof topFactorsRaw === 'object') {
    factorEntries = Object.entries(topFactorsRaw)
      .map(([key, val]: [string, any]) => {
        const raw = Number(val?.contribution ?? val?.score ?? val ?? 0);
        const contrib = normalizeContribution(raw);
        return {
          name: key.replace(/_/g, ' '),
          contrib,
        };
      })
      .filter((item) => Number.isFinite(item.contrib) && item.contrib > 0)
      .sort((a, b) => b.contrib - a.contrib)
      .slice(0, 3);
  }
  
  const sleepContrib = initialSleep < 7 ? Math.round((7 - initialSleep) * 4) : 0;
  const activityContrib = initialActivity < 0.6 ? Math.round((0.6 - initialActivity) * 30) : 0;
  const dietContrib = (result.input_snapshot?.diet_quality || 0) < 0.5 ? Math.round((0.5 - (result.input_snapshot?.diet_quality || 0)) * 20) : 0;

  if (factorEntries.length === 0) {
    factorEntries = [
      { name: 'Sleep', contrib: sleepContrib },
      { name: 'Activity', contrib: activityContrib },
      { name: 'Diet', contrib: dietContrib },
    ].filter((item) => item.contrib > 0);
  }

  // Simulator math (more clinically sound model)
  // Calculate gap to optimal sleep (8 hours)
  const initialSleepGap = Math.abs(initialSleep - 8);
  const simSleepGap = Math.abs(simSleep - 8);
  // If simulated gap is smaller, sleep improved. 1 hr improvement = ~4 point risk drop.
  const sleepImprovement = initialSleepGap - simSleepGap; 
  
  // Activity improvement is straightforward: higher is better (0.0 to 1.0)
  const activityImprovement = simActivity - initialActivity;

  const riskDrop = Math.round((sleepImprovement * 4) + (activityImprovement * 30));
  const simulatedRisk = Math.max(1, Math.min(99, originalMetabolicRisk - riskDrop));

  return (
    <div ref={container} className="pt-16 pb-32 border-t-2 border-dashed border-[#DF9E8D]/30 relative font-body">      
      <div className="bg-[#FAFAF7]">
      <div className="mb-16 result-anim opacity-0 text-center">
        <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight relative inline-flex items-center justify-center font-heading">
          <span className="relative inline-block px-6 py-2">
            <span className="absolute inset-0 bg-[#DF9E8D] transform -rotate-2 rounded-[0.5rem] -z-10 shadow-[2px_4px_0_#212A1F] border-2 border-[#212A1F]"
                  style={{ clipPath: 'polygon(1% 5%, 98% -2%, 99% 97%, 2% 100%)' }}>
            </span>
            <span className="text-[#2C382A]">Diagnostics Complete</span>
          </span>
        </h2>
        <p className="text-xl text-[#839F75] font-bold font-heading uppercase tracking-widest">{result.phenotype_signature?.replace(/_/g, ' ')}</p>
        {result.overall_risk !== undefined && (
          <p className="text-lg mt-2 text-[#212A1F] font-bold">
            Overall Risk: <span className="text-[#D48978]">{Math.round(result.overall_risk * 100)}%</span> 
            {result.risk_band && <span className="ml-2 px-3 py-1 bg-[#212A1F] text-[#F9F8F3] rounded-full text-xs uppercase tracking-widest">{result.risk_band.replace(/_/g, ' ')}</span>}
          </p>
        )}
      </div>

      {/* A. Risk Cards (Gamified) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Metabolic */}
        <div className={`p-8 rounded-[2rem] border-4 border-[#212A1F] shadow-[0_8px_0_#212A1F] ${metLevel.bg} result-anim opacity-0 relative overflow-hidden transition-transform hover:-translate-y-1 hover:shadow-[0_10px_0_#212A1F]`}>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <h4 className="text-lg font-bold tracking-widest uppercase text-[#212A1F] font-heading">Metabolic Risk</h4>
            <span className={`px-4 py-1 rounded-full border-2 border-[#212A1F] font-bold text-sm ${metLevel.bg} text-[#212A1F] shadow-[0_3px_0_#212A1F]`}>
              {metLevel.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2 relative z-10">
            <span className={`text-8xl font-black ${metLevel.text} tracking-tighter font-heading drop-shadow-[2px_2px_0_rgba(33,42,31,0.2)]`}>
              {originalMetabolicRisk}%
            </span>
          </div>
        </div>
        
        {/* Cardio */}
        <div className={`p-8 rounded-[2rem] border-4 border-[#212A1F] shadow-[0_8px_0_#212A1F] ${cardLevel.bg} result-anim opacity-0 relative overflow-hidden transition-transform hover:-translate-y-1 hover:shadow-[0_10px_0_#212A1F]`}>
          <div className="flex justify-between items-start mb-6 relative z-10">
            <h4 className="text-lg font-bold tracking-widest uppercase text-[#212A1F] font-heading">Estimated Cardio Risk</h4>
            <span className={`px-4 py-1 rounded-full border-2 border-[#212A1F] font-bold text-sm ${cardLevel.bg} text-[#212A1F] shadow-[0_3px_0_#212A1F]`}>
              {cardLevel.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2 relative z-10">
            <span className={`text-8xl font-black ${cardLevel.text} tracking-tighter font-heading drop-shadow-[2px_2px_0_rgba(33,42,31,0.2)]`}>
              {originalCardioRisk}%
            </span>
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#212A1F]/70">
            Behavioral factors estimate
          </p>
        </div>
      </div>

      <div className="mb-12 result-anim opacity-0 flex flex-col justify-center items-center px-4">
        <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 bg-[#E8EFE5] border-2 border-[#212A1F] rounded-xl sm:rounded-full py-2 sm:py-1.5 px-3 sm:px-4 shadow-[2px_2px_0_#212A1F]">
          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-[#DF9E8D] text-[#212A1F] rounded-full w-5 h-5 flex items-center justify-center border-2 border-[#212A1F]">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
            </div>
            <span className="font-heading font-black text-[11px] uppercase tracking-widest text-[#212A1F]">
              Screening Estimate
            </span>
          </div>
          <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-[#212A1F]/30"></span>
          <span className="text-xs font-semibold text-[#5F6F59] text-center">
            Behavioral pattern baseline, not a clinical diagnosis.
          </span>
          {glucoseContextLabel && (
            <>
              <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-[#212A1F]/30"></span>
              <span className="bg-[#F9F8F3] border-2 border-[#212A1F] rounded-full px-2.5 py-0.5 font-bold text-[9px] uppercase tracking-widest text-[#212A1F] shadow-[1px_1px_0_#212A1F] shrink-0">
                {glucoseContextLabel} Glucose
              </span>
            </>
          )}
        </div>
        {glucoseContextNote && (
          <p className="text-[#6C7D66] font-semibold text-xs mt-3 text-center">
            {glucoseContextNote}
          </p>
        )}
      </div>

      {/* AI Insight */}
      <div className="bg-[#ebd9d4] bg-opacity-[0.2] border-4 border-[#212A1F] shadow-[0_8px_0_#212A1F] rounded-[2rem] p-8 mb-12 result-anim opacity-0 relative">
        <div className="absolute -top-5 -left-5 bg-[#DF9E8D] text-[#F9F8F3] border-4 border-[#212A1F] w-14 h-14 rounded-full flex items-center justify-center shadow-[0_4px_0_#212A1F] z-10 rotate-12">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
        </div>
        <h4 className="text-sm font-black uppercase tracking-widest text-[#DF9E8D] mb-4 ml-6">Gemini Assessment</h4>
        <p className="text-2xl leading-relaxed text-[#212A1F] font-medium font-heading">
          {result.geminiInsight}
        </p>
      </div>

      {/* Suggested Tests & Recommended Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {result.suggested_tests && result.suggested_tests.length > 0 && (
          <div className="bg-[#E8EFE5] border-4 border-[#212A1F] shadow-[0_6px_0_#212A1F] p-8 rounded-[2rem] result-anim opacity-0">
            <h4 className="text-sm font-bold tracking-widest uppercase text-[#212A1F] mb-4 font-heading border-b-2 border-[#212A1F] pb-2 inline-block">Suggested Tests</h4>
            <ul className="space-y-4 mt-4">
              {result.suggested_tests.map((test: any, idx: number) => (
                <li key={idx} className="flex gap-3 text-[#212A1F]">
                  <span className="text-[#6D8D70] font-black text-xl">→</span>
                  <span className="font-medium">{test.test || test}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {result.recommended_actions && result.recommended_actions.length > 0 && (
          <div className="bg-[#FFF3E0] border-4 border-[#212A1F] shadow-[0_6px_0_#212A1F] p-8 rounded-[2rem] result-anim opacity-0">
            <h4 className="text-sm font-bold tracking-widest uppercase text-[#212A1F] mb-4 font-heading border-b-2 border-[#212A1F] pb-2 inline-block">Recommended Actions</h4>
            <ul className="space-y-4 mt-4">
              {result.recommended_actions.map((act: any, idx: number) => (
                <li key={idx} className="flex gap-3 text-[#212A1F]">
                  <span className="text-[#D4A373] font-black text-xl">→</span>
                  <span className="font-medium">{act.action || act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* C. Factor Breakdown */}
      <div className="mb-12 result-anim opacity-0">
        <h4 className="text-sm font-black uppercase tracking-widest text-[#839F75] mb-6 text-center">Risk Factor Breakdown</h4>
        {factorEntries.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-4">
            {factorEntries.map((factor, idx) => (
              <div key={idx} className="factor-anim bg-[#F9F8F3] border-4 border-[#212A1F] shadow-[0_6px_0_#212A1F] px-6 py-4 rounded-2xl flex items-center gap-3">
                <span className="text-[#212A1F] font-bold font-heading text-lg capitalize">{factor.name}</span>
                <span className="text-[#D48978] font-black text-xl">+{factor.contrib}% risk</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-[#6C7D66] font-semibold">No dominant risk contributor detected in this snapshot.</p>
        )}
      </div>

      {/* D. THE KILLER FEATURE: &quot;What If&quot; Simulator */}
      <div className="bg-[#212A1F] text-[#F9F8F3] rounded-[2rem] p-8 md:p-12 mb-16 result-anim opacity-0 shadow-[0_12px_0_#839F75] relative border-4 border-[#839F75]">
        <div className="absolute -top-6 -right-6 bg-[#839F75] text-[#212A1F] px-6 py-2 rounded-full border-4 border-[#212A1F] font-black font-heading tracking-widest uppercase rotate-6 shadow-[4px_4px_0_#212A1F] z-10">
          Simulator
        </div>
        
        <h3 className="text-3xl font-black font-heading mb-8">&quot;What If?&quot; Scenarios</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Sliders */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between font-bold font-heading text-lg">
                <label className="uppercase tracking-widest text-[#839F75]">Sleep (hours)</label>
                <span>{simSleep.toFixed(1)} h</span>
              </div>
              <div className="relative flex items-center h-8">
                <input 
                  type="range" 
                  min="3" max="10" step="0.5" 
                  value={simSleep} 
                  onChange={(e) => setSimSleep(parseFloat(e.target.value))}
                  className="w-full absolute z-10 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#DF9E8D] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#212A1F] [&::-webkit-slider-thumb]:shadow-[0_2px_0_#212A1F] focus:outline-none"
                />
                <div className="w-full h-3 bg-[#111610] rounded-full border-2 border-[#212A1F] absolute top-1/2 -translate-y-1/2 pointer-events-none"></div>
                <div 
                  className="h-3 bg-[#DF9E8D] rounded-full border-y-2 border-l-2 border-[#212A1F] absolute top-1/2 -translate-y-1/2 pointer-events-none pointer-events-none"
                  style={{ width: `calc(${(simSleep - 3) / 7 * 100}% + 1px)` }}
                ></div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between font-bold font-heading text-lg">
                <label className="uppercase tracking-widest text-[#839F75]">Activity Level</label>
                <span>{simActivity > 0.6 ? 'High' : simActivity > 0.3 ? 'Med' : 'Low'} ({(simActivity * 10).toFixed(0)})</span>
              </div>
              <div className="relative flex items-center h-8">
                <input 
                  type="range" 
                  min="0" max="1" step="0.1" 
                  value={simActivity} 
                  onChange={(e) => setSimActivity(parseFloat(e.target.value))}
                  className="w-full absolute z-10 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#DF9E8D] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#212A1F] [&::-webkit-slider-thumb]:shadow-[0_2px_0_#212A1F] focus:outline-none"
                />
                <div className="w-full h-3 bg-[#111610] rounded-full border-2 border-[#212A1F] absolute top-1/2 -translate-y-1/2 pointer-events-none"></div>
                <div 
                  className="h-3 bg-[#DF9E8D] rounded-full border-y-2 border-l-2 border-[#212A1F] absolute top-1/2 -translate-y-1/2 pointer-events-none pointer-events-none"
                  style={{ width: `calc(${simActivity * 100}% + 1px)` }}
                ></div>
              </div>
            </div>
          </div>
          
          {/* Reaction Screen */}
          <div className="bg-[#F9F8F3] text-[#212A1F] p-8 rounded-3xl border-4 border-[#212A1F] shadow-[8px_8px_0_#DF9E8D] text-center flex flex-col items-center justify-center relative">
            <p className="font-bold text-[#839F75] uppercase tracking-widest mb-4">Projected Metabolic Risk</p>
            <div className="flex items-center justify-center gap-4 text-5xl md:text-6xl font-black font-heading tracking-tighter">
              <span className="text-[#D48978] line-through decoration-4 opacity-60 decoration-[#212A1F]">{originalMetabolicRisk}%</span>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="text-[#839F75]"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              <span className="text-[#6D8D70]">{simulatedRisk}%</span>
            </div>
            {riskDrop > 5 ? (
              <p className="mt-4 text-[#212A1F] font-bold py-2 px-4 bg-[#E8EFE5] rounded-full border-2 border-[#212A1F] inline-block -rotate-2">
                Your risk drops from {originalMetabolicRisk}% → {simulatedRisk}%
              </p>
            ) : riskDrop < -5 ? (
              <p className="mt-4 text-[#F9F8F3] font-bold py-2 px-4 bg-[#D48978] rounded-full border-2 border-[#212A1F] inline-block rotate-2">
                Careful! Your risk would increase.
              </p>
            ) : (
              <p className="mt-4 text-[#212A1F] font-medium opacity-60">Small or no impact from this scenario.</p>
            )}
          </div>
        </div>
      </div>

      <div className="text-center result-anim opacity-0 pb-16">
        <button
          type="button"
          onClick={() => setShowDownloadPopup(true)}
          className="relative z-10 bg-[#DF9E8D] text-[#212A1F] px-10 py-5 rounded-full font-black text-xl uppercase tracking-widest transition-all font-heading shadow-[0_6px_0_#212A1F] border-4 border-[#212A1F] hover:bg-[#D48978] active:translate-y-[6px] active:shadow-[0_0px_0_#212A1F]"
        >
          Download Report
        </button>
      </div>

      {/* Caveat */}
      {result.model_reliability?.caveat_message && (
        <div className="text-center text-[#839F75] font-bold text-xs uppercase tracking-widest result-anim opacity-0 pb-8">
          <p>Model Note: {result.model_reliability.caveat_message}</p>
        </div>
      )}
      </div>

      {/* Download Popup */}
      {showDownloadPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#212A1F]/50 backdrop-blur-sm">
          <div className="bg-[#F9F8F3] border-4 border-[#212A1F] shadow-[8px_8px_0_#DF9E8D] rounded-3xl p-8 max-w-sm w-full font-body relative">
            <button 
              onClick={() => setShowDownloadPopup(false)}
              className="absolute top-4 right-4 text-[#212A1F] hover:text-[#D48978]"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <h3 className="text-2xl font-black font-heading mb-2 text-[#212A1F]">Save Report</h3>
            <p className="text-[#839F75] font-medium mb-6">Choose your preferred format:</p>
            
            <div className="flex flex-col gap-4">
              <button 
                onClick={downloadPDF}
                disabled={isDownloading}
                className="w-full py-4 bg-[#212A1F] text-[#F9F8F3] font-bold font-heading uppercase tracking-widest rounded-xl border-2 border-[#212A1F] hover:bg-[#323E2F] disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isDownloading ? 'Generating...' : 'Save as PDF'}
              </button>
              <button 
                onClick={downloadJSON}
                className="w-full py-4 bg-[#F9F8F3] text-[#212A1F] font-bold font-heading uppercase tracking-widest rounded-xl border-2 border-[#212A1F] hover:bg-[#E8EADD] flex justify-center items-center gap-2"
              >
                Save as JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}