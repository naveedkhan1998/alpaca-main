import { useState, useEffect, createElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, BarChart3, Shield, Zap } from 'lucide-react';

interface LoadingPhase {
  message: string;
  minDuration: number;
  maxDuration: number;
  progress: number;
  subTasks?: string[];
  icon?: React.ComponentType<{ className?: string }>;
}

const loadingPhases: LoadingPhase[] = [
  {
    message: 'Initializing Platform',
    minDuration: 1500,
    maxDuration: 3000,
    progress: 20,
    subTasks: [
      'Loading core systems',
      'Verifying credentials',
      'Starting services',
    ],
    icon: Zap,
  },
  {
    message: 'Connecting to Markets',
    minDuration: 2000,
    maxDuration: 4000,
    progress: 45,
    subTasks: [
      'Establishing connections',
      'Authenticating session',
      'Syncing market data',
    ],
    icon: TrendingUp,
  },
  {
    message: 'Loading Portfolio',
    minDuration: 1800,
    maxDuration: 3500,
    progress: 70,
    subTasks: [
      'Fetching positions',
      'Analyzing performance',
      'Building reports',
    ],
    icon: BarChart3,
  },
  {
    message: 'Finalizing Setup',
    minDuration: 1200,
    maxDuration: 2500,
    progress: 90,
    subTasks: [
      'Loading preferences',
      'Applying themes',
      'Setting up workspace',
    ],
    icon: Shield,
  },
  {
    message: 'Ready to Trade',
    minDuration: 800,
    maxDuration: 1500,
    progress: 100,
    subTasks: ['All systems ready', 'Welcome back!'],
    icon: TrendingUp,
  },
];

const LoadingScreen = () => {
  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [dots, setDots] = useState('');

  // Animated dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Realistic progress simulation for long loading times
  useEffect(() => {
    let phaseIndex = 0;
    let phaseStartTime = Date.now();
    let phaseDuration =
      Math.random() *
        (loadingPhases[0].maxDuration - loadingPhases[0].minDuration) +
      loadingPhases[0].minDuration;
    let lastProgress = 0;

    const updateProgress = () => {
      if (phaseIndex >= loadingPhases.length) return;

      const currentPhaseData = loadingPhases[phaseIndex];
      const elapsed = Date.now() - phaseStartTime;
      const phaseProgress = Math.min(elapsed / phaseDuration, 1);

      const jitter = (Math.random() - 0.5) * 0.5;
      const targetProgress =
        lastProgress +
        (currentPhaseData.progress - lastProgress) * phaseProgress;
      const newProgress = Math.min(
        Math.max(targetProgress + jitter, lastProgress),
        currentPhaseData.progress
      );

      setProgress(newProgress);
      setCurrentPhase(phaseIndex);

      if (phaseProgress >= 1) {
        lastProgress = currentPhaseData.progress;
        phaseIndex++;
        if (phaseIndex < loadingPhases.length) {
          phaseStartTime = Date.now();
          phaseDuration =
            Math.random() *
              (loadingPhases[phaseIndex].maxDuration -
                loadingPhases[phaseIndex].minDuration) +
            loadingPhases[phaseIndex].minDuration;
        }
      }
    };

    const interval = setInterval(updateProgress, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between bg-background text-foreground">
      {/* Top Bar */}
      <div className="flex h-10 items-center justify-between border-b border-border/80 px-4">
        <div className="flex items-center gap-2.5">
          <span className="brand-mark flex size-5 items-center justify-center rounded-none font-mono text-[11px] font-black leading-none">
            A
          </span>
          <span className="font-mono text-xs font-black uppercase tracking-wider text-foreground">
            Alpaca Terminal
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            ONLINE
          </span>
        </div>
      </div>

      {/* Centered Progress Module */}
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md rounded-none border border-border/80 bg-background">
          <div className="flex items-center justify-between border-b border-border/80 px-4 py-2.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              System Boot
            </span>
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
              Step {currentPhase + 1} / {loadingPhases.length}
            </span>
          </div>

          <div className="space-y-5 p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-border/80 bg-muted/20">
                {loadingPhases[currentPhase]?.icon &&
                  createElement(loadingPhases[currentPhase].icon!, {
                    className: 'h-4 w-4 text-foreground',
                  })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPhase}
                  className="min-w-0 flex-1 space-y-1"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="flex items-center font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                    {loadingPhases[currentPhase]?.message || 'Initializing'}
                    <span className="inline-block w-6 text-left text-muted-foreground">
                      {dots}
                    </span>
                  </h2>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {loadingPhases[currentPhase]?.subTasks?.[
                      Math.floor(Date.now() / 2000) %
                        (loadingPhases[currentPhase]?.subTasks?.length || 1)
                    ] || 'Processing...'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress Track */}
            <div className="space-y-2">
              <div className="relative h-1.5 w-full overflow-hidden rounded-none bg-muted">
                <motion.div
                  className="absolute left-0 top-0 h-full bg-foreground"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tabular-nums text-foreground">
                  {Math.round(progress)}%
                </span>
                <div className="flex items-center gap-1">
                  {loadingPhases.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1 transition-all ${
                        i === currentPhase
                          ? 'w-5 bg-foreground'
                          : i < currentPhase
                            ? 'w-2 bg-foreground/60'
                            : 'w-2 bg-border'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {progress > 20 && progress < 95 && (
              <div className="border-t border-border/60 pt-3">
                <p className="font-mono text-[10.5px] text-muted-foreground">
                  {progress < 50
                    ? 'Setting up your trading environment...'
                    : progress < 75
                      ? 'Loading real-time market data...'
                      : 'Preparing your workspace...'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Telemetry */}
      <div className="flex h-8 items-center justify-between border-t border-border/80 px-4 font-mono text-[10px] text-muted-foreground">
        <span>ALPACA OPEN-SOURCE CLIENT</span>
        <span>INITIALIZING FEED</span>
      </div>
    </div>
  );
};

export default LoadingScreen;
