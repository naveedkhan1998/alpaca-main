import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';

interface ErrorScreenProps {
  title?: string;
  description?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
}

const ErrorScreen = ({
  title = 'Connection Error',
  description = 'Unable to load chart data. Check your connection and try again.',
  primaryLabel = 'Try Again',
  secondaryLabel = 'Go Back',
  onPrimaryAction = () => window.location.reload(),
  onSecondaryAction = () => window.history.back(),
}: ErrorScreenProps) => {
  return (
    <div className="flex items-center justify-center h-[100dvh] bg-background px-4">
      <div className="w-full max-w-md p-6 text-center border rounded-none bg-background border-border">
        <div className="flex items-center justify-center w-14 h-14 mx-auto border rounded-none bg-destructive/10 border-destructive/25">
          <AlertTriangle className="w-7 h-7 text-destructive" />
        </div>

        <h1 className="mt-5 text-sm font-mono font-bold uppercase tracking-wider text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          {description}
        </p>

        <div className="flex flex-col gap-2 mt-6 sm:flex-row">
          <Button
            onClick={onPrimaryAction}
            className="flex-1 rounded-none border border-foreground font-mono uppercase tracking-wider text-xs shadow-none"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {primaryLabel}
          </Button>
          <Button
            variant="outline"
            onClick={onSecondaryAction}
            className="flex-1 rounded-none border border-border font-mono uppercase tracking-wider text-xs shadow-none"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {secondaryLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ErrorScreen;
