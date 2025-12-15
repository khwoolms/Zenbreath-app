import React, { useEffect, useState } from 'react';
import { BreathPhase } from '../types';

interface BreathingVisualizerProps {
  phase: BreathPhase;
  phaseTimeElapsed: number; // Seconds elapsed in current phase
  duration: number; // Total duration of current phase (e.g. 10s)
  tickVolume: number;
}

const BreathingVisualizer: React.FC<BreathingVisualizerProps> = ({ 
  phase, 
  phaseTimeElapsed, 
  duration,
}) => {
  // We use local state to smooth out the animation if the parent tick is coarse
  // However, CSS transition is best for smooth scaling.
  
  // Calculate percentage for scale/opacity
  // Inhale: 0 -> 100%, Exhale: 100% -> 0%
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    // If we are inhaling, we want to target scale 1.0
    // If we are exhaling, we want to target scale 0.3
    if (phase === BreathPhase.INHALE) {
        setScale(1.0);
    } else {
        setScale(0.3);
    }
  }, [phase]);

  const textLabel = phase === BreathPhase.INHALE ? "들이마시기 (Inhale)" : "내뱉기 (Exhale)";
  const colorClass = phase === BreathPhase.INHALE ? "bg-cyan-500 shadow-[0_0_60px_rgba(6,182,212,0.6)]" : "bg-blue-800 shadow-none";

  return (
    <div className="relative flex items-center justify-center w-80 h-80 sm:w-96 sm:h-96">
        {/* Outer track/guide */}
        <div className="absolute w-full h-full rounded-full border-2 border-slate-700 opacity-30"></div>
        <div className="absolute w-[30%] h-[30%] rounded-full border border-slate-700 opacity-20"></div>

        {/* The Breathing Circle */}
        <div 
            className={`rounded-full flex items-center justify-center text-white font-medium text-lg tracking-widest breath-transition ${colorClass}`}
            style={{
                width: '100%',
                height: '100%',
                transform: `scale(${scale})`,
                transitionDuration: `${duration}s`, // Dynamically set transition to match breath length
            }}
        >
        </div>

        {/* Center Text (Absolute to not scale with the bubble) */}
        <div className="absolute z-10 text-center pointer-events-none mix-blend-difference text-white">
           <h2 className="text-2xl font-light mb-2">{textLabel}</h2>
           <p className="text-4xl font-mono opacity-80">{Math.floor(phaseTimeElapsed)}s</p>
        </div>
    </div>
  );
};

export default BreathingVisualizer;