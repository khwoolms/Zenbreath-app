import React, { useState } from 'react';
import { AppState } from '../types';

interface ControlsProps {
  appState: AppState;
  tickVolume: number;
  setTickVolume: (val: number) => void;
  targetTime: string;
  setTargetTime: (val: string) => void;
  onStart: () => void;
  onStop: () => void;
  onCancelSchedule: () => void;
  installPrompt: any; // PWA Install Prompt Event
  onInstallClick: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  appState,
  tickVolume,
  setTickVolume,
  targetTime,
  setTargetTime,
  onStart,
  onStop,
  onCancelSchedule,
  installPrompt,
  onInstallClick
}) => {
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const isRunning = appState === AppState.BREATHING || appState === AppState.WARMUP;
  const isScheduled = appState === AppState.SCHEDULED;

  return (
    <div className="flex flex-col gap-6 w-full max-w-md bg-slate-800/50 p-6 rounded-2xl backdrop-blur-sm border border-slate-700 relative">
      
      {/* Volume Control */}
      <div className="flex flex-col gap-2">
        <label className="text-slate-400 text-sm flex justify-between">
            <span>초침 소리 크기 (Tick Volume)</span>
            <span>{Math.round(tickVolume * 100)}%</span>
        </label>
        <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.05" 
            value={tickVolume} 
            onChange={(e) => setTickVolume(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
      </div>

      {/* Schedule Control - Only show if not running */}
      {!isRunning && !isScheduled && (
        <div className="flex flex-col gap-2">
            <label className="text-slate-400 text-sm">시작 시간 설정 (Start Time)</label>
            <div className="flex gap-2">
                <input 
                    type="time" 
                    value={targetTime}
                    onChange={(e) => setTargetTime(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-lg p-3 text-center focus:ring-2 focus:ring-cyan-500 outline-none"
                />
            </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-4">
            {!isRunning && !isScheduled && (
                <button 
                    onClick={onStart}
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105"
                >
                    {targetTime ? "예약하기" : "지금 시작"}
                </button>
            )}

            {isScheduled && (
                <div className="flex-1 flex flex-col items-center gap-2">
                    <p className="text-cyan-400 animate-pulse text-sm">Waiting for {targetTime}...</p>
                    <button 
                        onClick={onCancelSchedule}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2 px-4 rounded-lg"
                    >
                        취소 (Cancel)
                    </button>
                </div>
            )}

            {isRunning && (
                <button 
                    onClick={onStop}
                    className="flex-1 bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/50 py-3 px-6 rounded-lg transition-colors"
                >
                    종료 (Stop)
                </button>
            )}
        </div>

        {/* PWA Install Area */}
        {!isRunning && (
            <div className="flex gap-2">
                {installPrompt && (
                    <button 
                        onClick={onInstallClick}
                        className="flex-1 text-slate-400 hover:text-white text-sm py-2 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        앱 설치하기
                    </button>
                )}
                <button 
                    onClick={() => setShowInstallHelp(true)}
                    className={`text-slate-400 hover:text-cyan-400 text-sm py-2 px-4 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors ${!installPrompt ? 'w-full' : ''}`}
                >
                    설치 방법 보기
                </button>
            </div>
        )}
      </div>

      {/* Install Help Modal */}
      {showInstallHelp && (
        <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center justify-center z-50 border border-slate-600">
            <h3 className="text-xl font-bold text-white mb-4">앱 설치 방법</h3>
            
            <div className="space-y-4 text-sm text-slate-300 w-full">
                <div className="bg-slate-800 p-3 rounded-lg">
                    <p className="font-bold text-cyan-400 mb-1">🤖 Android (Chrome)</p>
                    <p>1. 화면 우측 상단 메뉴 <span className="text-white">⋮</span> 클릭</p>
                    <p>2. <span className="text-white">'앱 설치'</span> 또는 <span className="text-white">'홈 화면에 추가'</span> 선택</p>
                </div>

                <div className="bg-slate-800 p-3 rounded-lg">
                    <p className="font-bold text-cyan-400 mb-1">🍎 iPhone (Safari)</p>
                    <p>1. 하단 중앙의 <span className="text-white">공유 버튼(□↑)</span> 클릭</p>
                    <p>2. 스크롤을 내려 <span className="text-white">'홈 화면에 추가'</span> 선택</p>
                </div>
            </div>

            <button 
                onClick={() => setShowInstallHelp(false)}
                className="mt-6 text-white border border-slate-500 px-6 py-2 rounded-full hover:bg-slate-700 transition-colors"
            >
                닫기
            </button>
        </div>
      )}

    </div>
  );
};

export default Controls;