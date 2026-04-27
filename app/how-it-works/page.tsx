'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Link from 'next/link';
import { Activity, Database, Server, FileText, Repeat, ArrowLeft } from 'lucide-react';

const FileTag = ({ path, label }: { path: string; label: string }) => (
  <span className="group relative inline-flex items-center justify-center font-mono text-[0.85em] font-bold bg-[#E8EFE5] hover:bg-[#2C382A] text-[#2C382A] hover:text-[#F9F8F3] px-2 py-0.5 mx-1 rounded border border-[#A5B3A1]/50 cursor-pointer transition-all duration-200 shadow-sm align-baseline">
    {label}
    <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 -translate-y-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#212A1F] text-[#F9F8F3] px-3 py-2 rounded text-xs whitespace-nowrap shadow-xl z-50 font-sans tracking-wide">
      {path}
      <span className="absolute top-full left-1/2 -translate-x-1/2 -translate-y-[1px] border-[5px] border-transparent border-t-[#212A1F]"></span>
    </span>
  </span>
);

export default function HowItWorks() {
  const container = useRef(null);

  const apiBridgeSnippet = (
    <>
      <span className="text-[#9CAAA0] italic">{"// Problem: Python logs mixed into stdout can corrupt JSON parsing"}<br/></span>
      <span className="text-[#9CAAA0] italic">{"// Solution: buffer streams, validate exit code, parse only last JSON line"}<br/><br/></span>
      <span className="text-[#DF9E8D] font-bold">import</span> {"{ "}spawn{" }"} <span className="text-[#DF9E8D] font-bold">from</span> <span className="text-[#839F75]">'child_process'</span>;{"\n\n"}
      <span className="text-[#DF9E8D] font-bold">const</span> payloadStr = JSON.<span className="text-[#A5B3A1]">stringify</span>(body);{"\n\n"}
      <span className="text-[#DF9E8D] font-bold">const</span> pythonProcess = <span className="text-[#A5B3A1]">spawn</span>(<span className="text-[#839F75]">'python'</span>, [wrapperPath, payloadStr], {"{\n"}
      {"  "}cwd: path.<span className="text-[#A5B3A1]">resolve</span>(process.<span className="text-[#A5B3A1]">cwd</span>(), <span className="text-[#839F75]">'../kenko-model'</span>),{"\n"}
      {"  "}shell: <span className="text-[#D48978]">false</span>{"\n"}
      {"}"});{"\n\n"}
      <span className="text-[#DF9E8D] font-bold">let</span> stdout = <span className="text-[#839F75]">''</span>;{"\n"}
      <span className="text-[#DF9E8D] font-bold">let</span> stderr = <span className="text-[#839F75]">''</span>;{"\n"}
      pythonProcess.stdout.on(<span className="text-[#839F75]">'data'</span>, (chunk) =&gt; stdout += chunk.<span className="text-[#A5B3A1]">toString</span>());{"\n"}
      pythonProcess.stderr.on(<span className="text-[#839F75]">'data'</span>, (chunk) =&gt; stderr += chunk.<span className="text-[#A5B3A1]">toString</span>());{"\n\n"}
      pythonProcess.on(<span className="text-[#839F75]">'close'</span>, (code) =&gt; {"{\n"}
      {"  "}<span className="text-[#DF9E8D] font-bold">if</span> (code !== <span className="text-[#D48978]">0</span>) <span className="text-[#DF9E8D] font-bold">throw</span> <span className="text-[#DF9E8D] font-bold">new</span> <span className="text-[#A5B3A1]">Error</span>(stderr || <span className="text-[#839F75]">'Python failed'</span>);{"\n"}
      {"  "}<span className="text-[#DF9E8D] font-bold">const</span> lines = stdout.<span className="text-[#A5B3A1]">trim</span>().<span className="text-[#A5B3A1]">split</span>(<span className="text-[#839F75]">'\\n'</span>);{"\n"}
      {"  "}<span className="text-[#DF9E8D] font-bold">const</span> jsonLine = lines[lines.length - <span className="text-[#D48978]">1</span>];{"\n"}
      {"  "}<span className="text-[#DF9E8D] font-bold">const</span> result = JSON.<span className="text-[#A5B3A1]">parse</span>(jsonLine);{"\n"}
      {"}"});
    </>
  );

  const localModelSnippet = (
    <>
      <span className="text-[#9CAAA0] italic">{"# Problem: Skewed datasets heavily biased towards healthy patients"}<br/></span>
      <span className="text-[#9CAAA0] italic">{"# Solution: Balanced class weights & max depths to prevent overfitting"}<br/><br/></span>
      <span className="text-[#DF9E8D] font-bold">from</span> sklearn.ensemble <span className="text-[#DF9E8D] font-bold">import</span> RandomForestClassifier{"\n"}
      <span className="text-[#DF9E8D] font-bold">import</span> joblib{"\n\n"}
      rf_model = <span className="text-[#A5B3A1]">RandomForestClassifier</span>({"(\n"}
      {"    "}n_estimators=<span className="text-[#D48978]">100</span>,{"\n"}
      {"    "}class_weight=<span className="text-[#839F75]">'balanced'</span>, <span className="text-[#9CAAA0] italic">{"# Penalize majority class errors"}</span>{"\n"}
      {"    "}max_depth=<span className="text-[#D48978]">10</span>,            <span className="text-[#9CAAA0] italic">{"# Cap depth to prevent overfit"}</span>{"\n"}
      {"    "}random_state=<span className="text-[#D48978]">42</span>{"\n"}
      {")\n\n"}
      rf_model.<span className="text-[#A5B3A1]">fit</span>(X_train, y_train){"\n"}
      joblib.<span className="text-[#A5B3A1]">dump</span>(rf_model, <span className="text-[#839F75]">'models/metabolic_model.joblib'</span>)
    </>
  );

  useGSAP(() => {
    const tl = gsap.timeline();
    
    // Animate hero text
    tl.fromTo(
      '.hiw-hero', 
      { y: 40, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 1, stagger: 0.15, ease: 'power4.out', delay: 0.2 }
    )
    // Animate the path line
    .fromTo(
      '.hiw-line', 
      { scaleY: 0, transformOrigin: 'top' }, 
      { scaleY: 1, duration: 1.5, ease: 'power3.inOut' }, 
      "-=0.5"
    )
    // Animate the step cards
    .fromTo(
      '.hiw-step', 
      { x: -30, opacity: 0 }, 
      { x: 0, opacity: 1, duration: 0.8, stagger: 0.2, ease: 'power3.out' }, 
      "-=1.2"
    )
    .fromTo(
      '.hiw-snippet',
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: 'power3.out' },
      "-=0.6"
    );

    // Floating animation for decorative shapes
    gsap.to('.floating-shape', {
      y: -15, 
      rotation: 5, 
      duration: 3, 
      repeat: -1, 
      yoyo: true, 
      ease: 'sine.inOut', 
      stagger: 0.2
    });
  }, { scope: container });

  const steps = [
    {
      title: "1. Client Data Acquisition",
      desc: (
        <>
          <FileTag path="app/page.tsx" label="Home" /> renders <FileTag path="app/components/VitalsForm.tsx" label="Vitals Form" />, where users enter age, BMI, glucose, blood pressure, activity, diet, sleep, fatigue, and smoking inputs.
        </>
      ),
      icon: Activity,
      color: "bg-[#DF9E8D]",
    },
    {
      title: "2. Secure API Bridging",
      desc: (
        <>
          <FileTag path="app/api/predict/route.ts" label="API Route" /> receives JSON from the form, serializes it, and spawns python <FileTag path="app/api/predict/wrapper.py" label="Python Wrapper" /> with cwd pointed to <FileTag path="../kenko-model" label="Model Dir" />.
        </>
      ),
      icon: Database,
      color: "bg-[#839F75]",
    },
    {
      title: "3. ML Payload Normalization",
      desc: (
        <>
          <FileTag path="app/api/predict/wrapper.py" label="Python Wrapper" /> parses argv JSON and imports <FileTag path="kenko-model/risk_engine.py" label="Risk Engine" />, where <code className="bg-[#E8EFE5] text-[#2C382A] px-1 rounded text-sm mx-0.5">_normalize_payload</code> handles aliases like activity -{">"} activity_level and smoke -{">"} smoking.
        </>
      ),
      icon: Server,
      color: "bg-[#D48978]",
    },
    {
      title: "4. Risk Engine Inference",
      desc: (
        <>
          <FileTag path="kenko-model/risk_engine.py" label="Risk Engine" /> loads <FileTag path="models/metabolic_model.joblib" label="Metabolic Model" /> and <FileTag path="models/cardio_model.joblib" label="Cardio Model" />, computes metabolic/cardio/nutrition risks, calibrates youth cardio risk, and returns confidence + phenotype signature.
        </>
      ),
      icon: FileText,
      color: "bg-[#84957D]",
    },
    {
      title: "5. Intervention Simulation",
      desc: (
        <>
          <FileTag path="kenko-model/risk_engine.py" label="Risk Engine" /> runs <code className="bg-[#E8EFE5] text-[#2C382A] px-1 rounded text-sm mx-0.5">_simulate_interventions</code> for sleep_recovery, movement_nutrition_boost, and metabolic_reset to estimate projected improvement percentages.
        </>
      ),
      icon: Repeat,
      color: "bg-[#DF9E8D]",
    },
    {
      title: "6. Dynamic UI Rendering",
      desc: (
        <>
          <FileTag path="app/components/ResultsDisplay.tsx" label="Results UI" /> renders risk bands, factor breakdown, top drivers, suggested tests, and intervention outcomes with animated UI cards and compact context pills.
        </>
      ),
      icon: Activity,
      color: "bg-[#839F75]",
    }
  ];

  return (
    <main ref={container} className="min-h-screen bg-[#212A1F] text-[#F9F8F3] overflow-x-hidden font-manrope flex flex-col">
      {/* Navbar / Top Back Link */}
      <div className="absolute top-6 left-6 md:top-10 md:left-10 z-50">
        <Link href="/" className="inline-flex items-center gap-2 text-[#A5B3A1] hover:text-[#F9F8F3] transition-colors font-bold font-heading uppercase tracking-widest text-sm hiw-hero">
          <ArrowLeft size={18} strokeWidth={3} />
          Back to Home
        </Link>
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 px-6 md:px-12 flex flex-col items-center text-center overflow-hidden shrink-0">
        <div className="absolute inset-0 pointer-events-none z-0 max-w-7xl mx-auto w-full">
          {/* Decorative SVG Graph */}
          <svg width="220" height="120" viewBox="0 0 250 150" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="absolute top-10 left-[5%] opacity-30 text-[#839F75] floating-shape rotate-[-12deg]">
            <path d="M 10 130 L 50 70 L 90 110 L 150 40 L 190 80 L 240 10" />
            <path d="M 210 15 L 240 10 L 235 40" strokeLinejoin="round" />
          </svg>
          {/* Decorative Oval */}
          <svg width="200" height="100" viewBox="0 0 200 100" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="absolute bottom-0 right-[5%] opacity-30 text-[#DF9E8D] floating-shape rotate-[8deg]">
            <ellipse cx="100" cy="50" rx="80" ry="30" strokeDasharray="16 12" />
          </svg>
        </div>

        <h1 className="hiw-hero text-[3rem] md:text-[5rem] lg:text-[6rem] font-bold tracking-tighter mb-6 text-[#F9F8F3] leading-[1.1] font-heading z-10">
          How <span className="text-[#839F75] italic">Kenko</span> Works
        </h1>
        <p className="hiw-hero text-lg md:text-xl font-medium text-[#A5B3A1] max-w-2xl px-4 leading-relaxed font-manrope z-10">
          A seamless pipeline from user input to actionable health insights, powered by localized Machine Learning and robust backend integration.
        </p>
      </section>

      {/* Steps Flow Section */}
      <section className="flex-grow bg-[#FAFAF7] text-[#2C382A] rounded-t-[3rem] md:rounded-t-[4rem] px-6 py-20 md:py-32 relative">
        <div className="max-w-4xl mx-auto relative">
          
          {/* Vertical Dashed Line */}
          <div className="absolute left-[39px] md:left-[59px] top-0 bottom-0 w-1 bg-[#2C382A]/10 rounded-full hiw-line origin-top"></div>
          
          <div className="flex flex-col gap-12 md:gap-16">
            {steps.map((step, index) => (
              <div key={index} className="hiw-step flex items-start gap-6 md:gap-10 relative">
                
                {/* Step Connector Node */}
                <div className={`shrink-0 ${step.color} w-20 h-20 md:w-32 md:h-32 rounded-2xl md:rounded-[2rem] border-4 border-[#212A1F] shadow-[4px_4px_0_#212A1F] flex items-center justify-center relative z-10 transform -rotate-2 hover:rotate-0 transition-transform duration-300`}>
                  <div className="hidden md:block">
                    <step.icon size={48} strokeWidth={2.5} className="text-[#212A1F]" />
                  </div>
                  <div className="block md:hidden">
                    <step.icon size={32} strokeWidth={2.5} className="text-[#212A1F]" />
                  </div>
                </div>
                
                {/* Step Content Card */}
                <div className="flex-1 bg-white border-4 border-[#212A1F] rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-[6px_6px_0_#212A1F] hover:shadow-[2px_2px_0_#212A1F] hover:translate-x-1 hover:translate-y-1 transition-all duration-300 relative top-1 md:top-2">
                  <h3 className="font-heading font-black text-xl md:text-2xl tracking-wide uppercase text-[#212A1F] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-[#5F6F59] font-semibold text-base md:text-lg leading-snug">
                    {step.desc}
                  </p>
                </div>
                
              </div>
            ))}
          </div>

          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="hiw-snippet bg-[#1F291D] text-[#F9F8F3] rounded-2xl border-4 border-[#212A1F] shadow-[6px_6px_0_#212A1F] p-5 md:p-6 overflow-x-auto">
              <h4 className="font-heading font-black uppercase tracking-widest text-sm text-[#A5B3A1] mb-3">IPC Bridge Stability & Security</h4>
              <pre className="text-xs md:text-sm leading-relaxed text-[#E8EFE5] font-mono">
                <code>{apiBridgeSnippet}</code>
              </pre>
            </div>
            <div className="hiw-snippet bg-[#1F291D] text-[#F9F8F3] rounded-2xl border-4 border-[#212A1F] shadow-[6px_6px_0_#212A1F] p-5 md:p-6 overflow-x-auto">
              <h4 className="font-heading font-black uppercase tracking-widest text-sm text-[#A5B3A1] mb-3">ML Training: Countering Data Skew</h4>
              <pre className="text-xs md:text-sm leading-relaxed text-[#E8EFE5] font-mono">
                <code>{localModelSnippet}</code>
              </pre>
            </div>
          </div>

        </div>
      </section>

      {/* Embedded Simple Footer within the Light Block */}
      <footer className="bg-[#FAFAF7] pt-10 pb-16 text-center text-[#9CAAA0] font-bold text-sm tracking-widest font-heading uppercase">
        <p>GNEC Hackathon 2026 Spring • SDG 3</p>
      </footer>
    </main>
  );
}