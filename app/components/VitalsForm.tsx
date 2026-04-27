'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const defaultInput = {
  age: 38,
  bmi: 31.2,
  glucose: 158,
  glucose_context: 'fasting',
  blood_pressure: 142,
  activity_level: 0.2,
  diet_quality: 0.25,
  sleep_hours: 5.8,
  fatigue: 1,
  smoking: 0,
};

export function VitalsForm({
  onResult,
  onError,
}: {
  onResult: (data: any) => void;
  onError: (err: unknown) => void;
}) {
  const container = useRef(null);
  const [formData, setFormData] = useState(defaultInput);
  const [loading, setLoading] = useState(false);
  const [showBmiPopup, setShowBmiPopup] = useState(false);
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');

  useGSAP(() => {
    // Zoom in animation for cards
    gsap.fromTo(
      '.card-zoom', 
      { scale: 0.9, opacity: 0 }, 
      { scale: 1, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.15, delay: 0.8 }
    );

    // Scroll reveal animation
    gsap.utils.toArray('.scroll-fade').forEach((element: any) => {
      gsap.fromTo(
        element, 
        { y: 60, opacity: 0 }, 
        {
          y: 0, opacity: 1, 
          duration: 1, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
          }
        }
      );
    });
  }, { scope: container });

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (name === 'glucose_context') {
      setFormData({ ...formData, [name]: value });
      return;
    }
    setFormData({ ...formData, [name]: Number(value) });
  };

  const bmiFromPopup = (() => {
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || !w || h <= 0 || w <= 0) return null;
    const heightInMeters = h / 100;
    return w / (heightInMeters * heightInMeters);
  })();

  const applyBmiFromPopup = () => {
    if (!bmiFromPopup) return;
    setFormData({ ...formData, bmi: Number(bmiFromPopup.toFixed(1)) });
    setShowBmiPopup(false);
  };

  const activityLabel =
    formData.activity_level < 0.34
      ? 'Low'
      : formData.activity_level < 0.67
        ? 'Moderate'
        : 'High';

  const dietLabel =
    formData.diet_quality < 0.34
      ? 'Needs improvement'
      : formData.diet_quality < 0.67
        ? 'Fair'
        : 'Good';

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    onResult(null); // Reset
    onError(null);

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: Number(formData.age),
          bmi: Number(formData.bmi),
          glucose: Number(formData.glucose),
          glucose_context: formData.glucose_context,
          blood_pressure: Number(formData.blood_pressure),
          activity_level: Number(formData.activity_level),
          diet_quality: Number(formData.diet_quality),
          sleep_hours: Number(formData.sleep_hours),
          fatigue: Number(formData.fatigue),
          smoking: Number(formData.smoking),
        })
      });
      const raw = await res.text();
      let data: any = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        const statusMessage = `Inference request failed (${res.status})`;
        const details =
          typeof data.error === 'string'
            ? data.error
            : raw || statusMessage;
        throw new Error(details);
      }

      if (data.error) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Inference API returned an error.');
      }

      onResult(data);

    } catch (err: unknown) {
      console.error(err);
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'string'
            ? err
            : 'Unexpected client error while calling inference API.';
      onError(message);
    }
    setLoading(false);
  };

  return (
    <div ref={container}>
      <div className="mb-16 scroll-fade">
        <h2 className="text-4xl md:text-5xl font-bold text-[#2C3627] mb-4 tracking-tight font-heading">Patient Vitals</h2>
        <p className="text-xl text-[#798873]">Adjust the metrics to synthesize a secure phenotype prediction.</p>
      </div>

      <form onSubmit={handleSubmit} className="mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Age</label>
            <input
              type="number"
              name="age"
              min="1"
              max="120"
              value={formData.age}
              onChange={handleChange}
              className="w-full bg-transparent text-4xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading"
            />
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">BMI</label>
            <input
              type="number"
              name="bmi"
              step="0.1"
              min="10"
              max="60"
              value={formData.bmi}
              onChange={handleChange}
              className="w-full bg-transparent text-4xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading"
            />
            <button
              type="button"
              onClick={() => setShowBmiPopup(true)}
              className="mt-4 w-fit text-xs px-3 py-2 rounded-full border-2 border-[#839F75] text-[#5F7558] font-bold uppercase tracking-widest hover:bg-[#E8EFE5]"
            >
              Calculate BMI
            </button>
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Glucose</label>
            <input
              type="number"
              name="glucose"
              min="40"
              max="400"
              value={formData.glucose}
              onChange={handleChange}
              className="w-full bg-transparent text-4xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading"
            />
            <select
              name="glucose_context"
              value={formData.glucose_context}
              onChange={handleChange}
              className="mt-4 w-full bg-transparent text-sm font-bold uppercase tracking-widest text-[#5F7558] focus:outline-none"
            >
              <option value="fasting">Fasting sample</option>
              <option value="random">Random sample</option>
              <option value="unknown">Unknown sample type</option>
            </select>
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Blood Pressure</label>
            <input
              type="number"
              name="blood_pressure"
              min="70"
              max="220"
              value={formData.blood_pressure}
              onChange={handleChange}
              className="w-full bg-transparent text-4xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading"
            />
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Activity Level</label>
            <div className="flex items-baseline gap-3 mb-3 text-[#2C3627]">
              <span className="text-2xl font-bold font-heading">{activityLabel}</span>
              <span className="text-sm font-semibold opacity-60">{Math.round(formData.activity_level * 100)}%</span>
            </div>
            <div className="relative flex items-center h-8">
              <input
                type="range"
                name="activity_level"
                min="0"
                max="1"
                step="0.05"
                value={formData.activity_level}
                onChange={handleChange}
                className="w-full absolute z-10 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#839F75] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#2C3627] [&::-webkit-slider-thumb]:shadow-[0_2px_0_#2C3627] focus:outline-none"
              />
              <div className="w-full h-3 bg-[#E5E9E0] rounded-full border-2 border-[#2C3627] absolute top-1/2 -translate-y-1/2 pointer-events-none"></div>
              <div 
                className="h-3 bg-[#839F75] rounded-full border-y-2 border-l-2 border-[#2C3627] absolute top-1/2 -translate-y-1/2 pointer-events-none pointer-events-none"
                style={{ width: `calc(${formData.activity_level * 100}% + 1px)` }}
              ></div>
            </div>
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Diet Quality</label>
            <div className="flex items-baseline gap-3 mb-3 text-[#2C3627]">
              <span className="text-2xl font-bold font-heading">{dietLabel}</span>
              <span className="text-sm font-semibold opacity-60">{Math.round(formData.diet_quality * 100)}%</span>
            </div>
            <div className="relative flex items-center h-8">
              <input
                type="range"
                name="diet_quality"
                min="0"
                max="1"
                step="0.05"
                value={formData.diet_quality}
                onChange={handleChange}
                className="w-full absolute z-10 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-[#839F75] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#2C3627] [&::-webkit-slider-thumb]:shadow-[0_2px_0_#2C3627] focus:outline-none"
              />
              <div className="w-full h-3 bg-[#E5E9E0] rounded-full border-2 border-[#2C3627] absolute top-1/2 -translate-y-1/2 pointer-events-none"></div>
              <div 
                className="h-3 bg-[#839F75] rounded-full border-y-2 border-l-2 border-[#2C3627] absolute top-1/2 -translate-y-1/2 pointer-events-none pointer-events-none"
                style={{ width: `calc(${formData.diet_quality * 100}% + 1px)` }}
              ></div>
            </div>
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Sleep Hours</label>
            <input
              type="number"
              name="sleep_hours"
              step="0.1"
              min="0"
              max="14"
              value={formData.sleep_hours}
              onChange={handleChange}
              className="w-full bg-transparent text-4xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading"
            />
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Fatigue</label>
            <select
              name="fatigue"
              value={formData.fatigue}
              onChange={handleChange}
              className="w-full bg-transparent text-3xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading appearance-none"
            >
              <option value={0}>No / Rarely</option>
              <option value={1}>Yes / Frequent</option>
            </select>
          </div>

          <div className="card-zoom bg-[#F4F5EF] p-6 rounded-[2rem] flex flex-col justify-center">
            <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-3 block">Smoking</label>
            <select
              name="smoking"
              value={formData.smoking}
              onChange={handleChange}
              className="w-full bg-transparent text-3xl leading-none font-semibold text-[#303D2A] focus:outline-none font-heading appearance-none"
            >
              <option value={0}>Non-smoker</option>
              <option value={1}>Smoker</option>
            </select>
          </div>
        </div>

        <div className="flex mt-12 scroll-fade">
            <button 
              type="submit" 
              disabled={loading}
              className="bg-[#D38B7B] disabled:bg-[#D5D8CF] disabled:text-[#A1A89A] text-[#FFF9F5] px-10 py-5 rounded-full font-bold text-xl hover:bg-[#BA7263] transition-colors w-full md:w-auto"
            >
              {loading ? 'Synthesizing...' : 'Predict Trajectory'}
            </button>
        </div>
      </form>

      {showBmiPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#212A1F]/45 p-4">
          <div className="w-full max-w-md rounded-[2rem] bg-[#F9F8F3] border-4 border-[#212A1F] shadow-[0_10px_0_#839F75] p-8">
            <h3 className="text-2xl font-black font-heading text-[#2C3627]">BMI Calculator</h3>
            <p className="text-sm text-[#70856A] mt-2 mb-6">Enter your height and weight to auto-fill BMI.</p>

            <div className="space-y-4">
              <div>
                <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-2 block">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="e.g. 170"
                  className="w-full rounded-xl border-2 border-[#DCE2D5] bg-white px-4 py-3 text-[#2C3627] font-semibold focus:outline-none focus:border-[#839F75]"
                />
              </div>

              <div>
                <label className="text-[#84957D] font-bold uppercase tracking-widest text-[10px] mb-2 block">Weight (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 72"
                  className="w-full rounded-xl border-2 border-[#DCE2D5] bg-white px-4 py-3 text-[#2C3627] font-semibold focus:outline-none focus:border-[#839F75]"
                />
              </div>

              <div className="rounded-xl bg-[#EEF2E9] px-4 py-3 text-[#2C3627] font-semibold">
                Calculated BMI: {bmiFromPopup ? bmiFromPopup.toFixed(1) : '--'}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowBmiPopup(false)}
                className="flex-1 rounded-full border-2 border-[#A8B5A1] px-4 py-3 font-bold text-[#5E7257]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyBmiFromPopup}
                disabled={!bmiFromPopup}
                className="flex-1 rounded-full border-2 border-[#212A1F] bg-[#DF9E8D] px-4 py-3 font-bold text-[#212A1F] disabled:opacity-50"
              >
                Use BMI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}