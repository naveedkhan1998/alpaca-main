import React from 'react';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface PanelHeaderProps {
  title: string;
  icon?: React.ReactNode;
  onClose?: () => void;
  dense?: boolean;
  minimal?: boolean;
}

const PanelHeader: React.FC<PanelHeaderProps> = ({
  title,
  icon,
  onClose,
  dense,
  minimal = true,
}) => {
  if (minimal && onClose) {
    return (
      <div className="sticky z-20 flex justify-end mr-2 top-1.5">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="p-0 transition-colors rounded-none w-6 h-6 text-muted-foreground hover:text-foreground hover:bg-transparent"
          aria-label={`Hide ${title.toLowerCase()}`}
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
    );
  }

  // Standard header
  return (
    <div
      className={`flex items-center justify-between ${
        dense ? 'h-7 px-3' : 'h-9 px-3.5'
      } border-b border-border/80 bg-background`}
    >
      <div className="flex items-center gap-2">
        {icon ? (
          <span className="text-muted-foreground flex items-center">
            {icon}
          </span>
        ) : null}
        <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-foreground">
          {title}
        </span>
      </div>
      {onClose ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="w-6 h-6 p-0 transition-colors rounded-none text-muted-foreground hover:text-destructive hover:bg-transparent"
          aria-label={`Hide ${title.toLowerCase()}`}
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      ) : null}
    </div>
  );
};

export default PanelHeader;
