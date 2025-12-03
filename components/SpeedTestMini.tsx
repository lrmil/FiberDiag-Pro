import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, ArrowDown, ArrowUp } from 'lucide-react';
import { TestState } from '../types';

export const SpeedTestMini: React.FC = () => {
  const [state, setState] = useState<TestState>(TestState.IDLE);
  const [download, setDownload] = useState(0);
  const [upload, setUpload] = useState(0);
  const [progress, setProgress] = useState(0);

  const startTest = () => {
    setState(TestState.RUNNING);
    setDownload(0);
    setUpload(0);
    setProgress(0);
  };

  useEffect(() => {
    if (state !== TestState.RUNNING) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setState(TestState.COMPLETE);
          return 100;
        }
        return prev + 1;
      });

      // Simulation Logic
      if (progress < 50) {
        // Download phase
        setDownload(prev => {
            const target = 850 + Math.random() * 100; // Simulating Gigabit fiber
            return prev + (target - prev) * 0.1;
        });
      } else {
        // Upload phase
        setUpload(prev => {
            const target = 450 + Math.random() * 50; 
            return prev + (target - prev) * 0.1;
        });
      }

    }, 50);

    return () => clearInterval(interval);
  }, [state, progress]);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <span className="w-2 h-6 bg-cyan-500 rounded-full"></span>
          Speed Test Mini
        </h3>
        <button
          onClick={startTest}
          disabled={state === TestState.RUNNING}
          className={`p-2 rounded-full transition-all ${
            state === TestState.RUNNING 
              ? 'bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500' 
              : 'bg-cyan-500 text-white hover:bg-cyan-600 shadow-lg shadow-cyan-500/30'
          }`}
        >
          {state === TestState.RUNNING ? <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full" /> : state === TestState.COMPLETE ? <RotateCcw size={20} /> : <Play size={20} />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="relative p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1 text-emerald-500">
                <ArrowDown size={16} />
                <span className="text-xs font-bold uppercase">Download</span>
            </div>
            <div className="text-2xl font-black text-slate-800 dark:text-white">
                {download.toFixed(0)} <span className="text-sm font-normal text-slate-500">Mbps</span>
            </div>
          </div>
          {/* Progress Bar Background */}
          {state === TestState.RUNNING && progress < 50 && (
             <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 transition-all duration-75" style={{ width: `${progress * 2}%` }} />
          )}
        </div>

        <div className="relative p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1 text-purple-500">
                    <ArrowUp size={16} />
                    <span className="text-xs font-bold uppercase">Upload</span>
                </div>
                <div className="text-2xl font-black text-slate-800 dark:text-white">
                    {upload.toFixed(0)} <span className="text-sm font-normal text-slate-500">Mbps</span>
                </div>
            </div>
            {state === TestState.RUNNING && progress >= 50 && (
             <div className="absolute bottom-0 left-0 h-1 bg-purple-500 transition-all duration-75" style={{ width: `${(progress - 50) * 2}%` }} />
          )}
        </div>
      </div>
    </div>
  );
};