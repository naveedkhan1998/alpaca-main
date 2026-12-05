import { Loader2, BarChart3 } from 'lucide-react';

const LoadingScreen = () => {
  return (
    <div
      role="status"
      aria-busy="true"
      className="flex items-center justify-center h-[100dvh] bg-background px-4"
    >
      <div className="w-full max-w-md p-6 text-center border rounded-none bg-background border-border">
        <div className="relative flex items-center justify-center w-14 h-14 mx-auto border rounded-none bg-muted/10 border-border">
          <BarChart3 className="w-7 h-7 text-foreground" />
          <Loader2
            className="absolute w-14 h-14 animate-spin text-muted-foreground/30"
            aria-label="Loading chart data"
          />
        </div>
        <p className="mt-5 text-xs font-mono font-bold uppercase tracking-wider text-foreground">
          Loading chart data...
        </p>
        <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          This may take a moment&hellip;
        </p>

        {/* Skeleton chart placeholder */}
        <div className="flex items-end gap-1 mx-auto mt-5 h-10 w-48">
          {[40, 65, 55, 80, 45, 70, 60, 50, 75, 85, 55, 65].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-none bg-muted animate-pulse"
              style={{ height: `${h}%`, animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
