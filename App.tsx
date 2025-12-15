import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, BreathPhase } from './types';
import BreathingVisualizer from './components/BreathingVisualizer';
import Controls from './components/Controls';
import { playTick, playChime, playGeminiAudio } from './services/audioUtils';
import { fetchGuidanceAudio } from './services/geminiService';

const TOTAL_SESSION_MINUTES = 60;
const BREATH_DURATION_SEC = 10; // 10s In, 10s Out

const App: React.FC = () => {
  // --- State ---
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [targetTime, setTargetTime] = useState<string>('');
  const [tickVolume, setTickVolume] = useState<number>(0.2); // Default weak sound
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  
  // Timer State
  const [secondsElapsed, setSecondsElapsed] = useState(0); // Total session time
  const [phaseTime, setPhaseTime] = useState(0); // Time in current breath phase (0-10)
  const [phase, setPhase] = useState<BreathPhase>(BreathPhase.INHALE);
  
  // Refs for intervals and audio
  const timerIntervalRef = useRef<number | null>(null);
  const schedulerIntervalRef = useRef<number | null>(null);
  const audioFetchedRef = useRef<boolean>(false);

  // --- Helpers ---

  const switchPhase = useCallback(() => {
    setPhase(prev => prev === BreathPhase.INHALE ? BreathPhase.EXHALE : BreathPhase.INHALE);
    setPhaseTime(0);
  }, []);

  const handleTick = useCallback(() => {
    // Determine current second in cycle
    setPhaseTime(prev => {
        const nextTime = prev + 1;
        // Check if we need to switch phase
        if (nextTime > BREATH_DURATION_SEC) {
            // This case handles the drift if checkInterval misses slightly, but switchPhase below is primary
            return 1;
        }
        return nextTime;
    });

    setSecondsElapsed(prev => prev + 1);
    playTick(tickVolume);
  }, [tickVolume]);

  // --- Effects ---

  // 0. PWA Install Prompt Listener
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // 1. Scheduler Logic
  useEffect(() => {
    if (appState === AppState.SCHEDULED) {
      schedulerIntervalRef.current = window.setInterval(() => {
        const now = new Date();
        const currentTimeString = now.toTimeString().slice(0, 5); // HH:MM
        
        if (currentTimeString === targetTime) {
            playChime();
            startSession();
        }
      }, 1000);
    } else {
        if (schedulerIntervalRef.current) clearInterval(schedulerIntervalRef.current);
    }
    return () => {
        if (schedulerIntervalRef.current) clearInterval(schedulerIntervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appState, targetTime]);

  // 2. Main Breathing Timer
  useEffect(() => {
    if (appState === AppState.WARMUP || appState === AppState.BREATHING) {
      timerIntervalRef.current = window.setInterval(() => {
        
        handleTick();

        // Check phase switch logic
        // We use a functional update in handleTick, but we also need to sync phase switching strictly
        setPhaseTime(current => {
            if (current >= BREATH_DURATION_SEC) {
                switchPhase();
                return 0; // Reset
            }
            return current;
        });

        // Warmup Transition (1 minute)
        setSecondsElapsed(total => {
            if (appState === AppState.WARMUP && total >= 60) {
                setAppState(AppState.BREATHING);
            }
            // Finish session
            if (total >= TOTAL_SESSION_MINUTES * 60) {
                stopSession();
            }
            return total;
        });

      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [appState, handleTick, switchPhase]);

  // --- Handlers ---

  const startSession = async () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (schedulerIntervalRef.current) clearInterval(schedulerIntervalRef.current);
    
    // Reset counters
    setSecondsElapsed(0);
    setPhaseTime(0);
    setPhase(BreathPhase.INHALE);
    setAppState(AppState.WARMUP);

    // Trigger AI Voice
    if (!audioFetchedRef.current) {
        try {
            const audioData = await fetchGuidanceAudio();
            if (audioData) {
                await playGeminiAudio(audioData);
                audioFetchedRef.current = true;
            }
        } catch (e) {
            console.error("Failed to play guidance", e);
        }
    }
  };

  const handleStartRequest = () => {
    if (targetTime) {
        setAppState(AppState.SCHEDULED);
    } else {
        startSession();
    }
  };

  const stopSession = () => {
    setAppState(AppState.IDLE);
    setSecondsElapsed(0);
    setPhaseTime(0);
    setPhase(BreathPhase.INHALE);
    setTargetTime('');
  };

  const cancelSchedule = () => {
    setAppState(AppState.IDLE);
  };

  const handleInstallClick = () => {
    if (installPrompt) {
        installPrompt.prompt();
        installPrompt.userChoice.then((choiceResult: any) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the install prompt');
            }
            setInstallPrompt(null);
        });
    }
  };

  // --- Render ---

  // Calculate remaining time for display
  const totalSeconds = TOTAL_SESSION_MINUTES * 60;
  const remainingSeconds = totalSeconds - secondsElapsed;
  const minsLeft = Math.floor(remainingSeconds / 60);
  const secsLeft = remainingSeconds % 60;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-slate-900 text-slate-200 selection:bg-cyan-500/30">
      
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-cyan-900/30 rounded-full blur-3xl mix-blend-screen animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-900/20 rounded-full blur-3xl mix-blend-screen"></div>
      </div>

      <div className="z-10 flex flex-col items-center w-full max-w-4xl gap-12">
        
        {/* Header */}
        <header className="text-center">
            <h1 className="text-3xl md:text-5xl font-thin tracking-widest text-white mb-2">ZEN BREATH</h1>
            <p className="text-slate-400 text-sm md:text-base">10s Inhale • 10s Exhale • 1 Hour Focus</p>
        </header>

        {/* Status Indicator */}
        <div className="h-8">
            {appState === AppState.SCHEDULED && <span className="text-yellow-400 animate-pulse">Scheduled for {targetTime}</span>}
            {appState === AppState.WARMUP && <span className="text-cyan-400">Warmup: Listen to the guidance...</span>}
            {appState === AppState.BREATHING && <span className="text-emerald-400">Session in progress</span>}
            {appState === AppState.COMPLETED && <span className="text-green-400">Session Complete. Well done.</span>}
        </div>

        {/* Main Visualizer */}
        <div className="py-8">
            <BreathingVisualizer 
                phase={phase}
                phaseTimeElapsed={phaseTime}
                duration={BREATH_DURATION_SEC}
                tickVolume={tickVolume}
            />
        </div>

        {/* Timer Display */}
        {(appState === AppState.BREATHING || appState === AppState.WARMUP) && (
             <div className="text-2xl font-mono text-slate-500">
                {minsLeft.toString().padStart(2, '0')}:{secsLeft.toString().padStart(2, '0')} remaining
             </div>
        )}

        {/* Controls */}
        <Controls 
            appState={appState}
            tickVolume={tickVolume}
            setTickVolume={setTickVolume}
            targetTime={targetTime}
            setTargetTime={setTargetTime}
            onStart={handleStartRequest}
            onStop={stopSession}
            onCancelSchedule={cancelSchedule}
            installPrompt={installPrompt}
            onInstallClick={handleInstallClick}
        />
      </div>
    </div>
  );
};

export default App;