import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface ProgressState {
  currentBatch: number;
  totalBatches: number;
  processedCount: number;
  totalCount: number;
}

export function ProcessingView({ progress }: { progress: ProgressState }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Real elapsed time counter
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}s`;
  };

  // Calculate real percentage based on AI batch completion
  const percentage = progress.totalCount > 0 
    ? Math.round((progress.processedCount / progress.totalCount) * 100) 
    : 0;

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-100px)] w-full max-w-md mx-auto">
      <Loader2 className="w-6 h-6 text-zinc-400 animate-spin mb-6" />
      <h2 className="text-base font-medium text-zinc-100 mb-1">Triaging Leads via AI Engine</h2>
      
      {/* Live Data Injection */}
      <p className="text-sm text-zinc-500 mb-8 font-mono">
        Processing Batch {Math.max(1, progress.currentBatch)} of {Math.max(1, progress.totalBatches)} ({progress.processedCount}/{progress.totalCount} leads)
      </p>
      
      <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className="h-full bg-zinc-200 transition-all duration-300 ease-in-out" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      <div className="w-full flex justify-between mt-3 text-xs font-mono text-zinc-500">
        <span>Elapsed: {formatTime(elapsedSeconds)}</span>
        <span>{percentage}% Complete</span>
      </div>
    </div>
  );
}