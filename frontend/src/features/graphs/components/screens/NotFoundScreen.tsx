import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  RefreshCw,
  TrendingUp,
  Clock,
  List,
  Search,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NotFoundScreen = () => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-center h-[100dvh] bg-background px-4 overflow-hidden">
      <motion.div
        role="region"
        aria-labelledby="nf-title"
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="p-6 text-center border rounded-none bg-background border-border">
          {/* Icon */}
          <div className="relative mx-auto mb-5 w-14 h-14">
            <div className="flex items-center justify-center w-14 h-14 mx-auto border rounded-none bg-muted/10 border-border">
              <BarChart3 className="w-7 h-7 text-foreground" />
            </div>
            <div className="absolute -top-1.5 -right-1.5 p-1 rounded-none bg-background border border-border">
              <TrendingUp className="w-3 h-3 text-foreground" />
            </div>
          </div>

          {/* Title & Description */}
          <h1
            id="nf-title"
            className="text-sm font-mono font-bold uppercase tracking-wider text-foreground"
          >
            No Data Available
          </h1>
          <p className="mt-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
            Please select an instrument to view detailed charts and market data
          </p>

          {/* Suggestions */}
          <div className="p-3 mt-5 border rounded-none bg-muted/20 border-border">
            <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold uppercase tracking-wider text-foreground">
              <Search className="w-3.5 h-3.5 text-foreground" />
              <span>Quick Tips</span>
            </div>
            <div className="space-y-2 text-[10px] font-mono uppercase tracking-wider text-muted-foreground text-left">
              {[
                { icon: List, text: 'Pick a symbol from your watchlist' },
                { icon: Clock, text: 'Try a different timeframe' },
                { icon: RefreshCw, text: 'Refresh the page if issues persist' },
              ].map((tip, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <div className="shrink-0 p-1 rounded-none border border-border bg-background">
                    <tip.icon className="w-3.5 h-3.5 text-foreground" />
                  </div>
                  <span>{tip.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 mt-5 sm:flex-row">
            <Button
              onClick={() => navigate(-1)}
              className="flex-1 h-9 rounded-none border border-foreground font-mono uppercase tracking-wider text-xs shadow-none group"
            >
              <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
              Go Back
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="flex-1 h-9 rounded-none border border-border font-mono uppercase tracking-wider text-xs shadow-none group"
            >
              <RefreshCw className="w-4 h-4 mr-2 transition-transform duration-500 group-hover:rotate-180" />
              Reload
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFoundScreen;
