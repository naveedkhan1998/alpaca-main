import React from 'react';
import {
  Check,
  X,
  AlertTriangle,
  Building2,
  Globe,
  Calendar,
  Activity,
  DollarSign,
  Layers,
  LucideIcon,
} from 'lucide-react';
import { Asset } from '@/types/common-types';

interface AssetDetailsProps {
  asset: Asset;
}

export const AssetDetails: React.FC<AssetDetailsProps> = ({ asset }) => {
  const StatusItem = ({
    value,
    label,
    description,
  }: {
    value: boolean;
    label: string;
    description?: string;
  }) => (
    <div className="flex items-center justify-between px-3 py-2.5 border border-border/80 rounded-none bg-background">
      <div className="space-y-0.5">
        <span className="text-[12px] font-medium text-foreground">{label}</span>
        {description && (
          <p className="text-[11px] text-muted-foreground">{description}</p>
        )}
      </div>
      <div
        className={`flex items-center justify-center w-6 h-6 border rounded-none bg-background ${
          value
            ? 'border-emerald-600/40 text-emerald-600 dark:border-emerald-400/40 dark:text-emerald-400'
            : 'border-border/80 text-muted-foreground'
        }`}
      >
        {value ? (
          <Check className="w-3.5 h-3.5" />
        ) : (
          <X className="w-3.5 h-3.5" />
        )}
      </div>
    </div>
  );

  const DetailRow = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: LucideIcon;
    label: string;
    value: React.ReactNode;
  }) => (
    <div className="flex items-center justify-between py-2.5 border-b border-border/60 last:border-0">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="w-3.5 h-3.5" />
        <span className="font-mono text-[10px] uppercase tracking-wider">
          {label}
        </span>
      </div>
      <div className="font-mono tabular-nums text-[12px] font-medium text-foreground">
        {value}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-px border border-border/80 bg-border/80 md:grid-cols-2 lg:grid-cols-3">
      {/* Market Overview Panel */}
      <section className="flex flex-col bg-background">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/80">
          <Activity className="w-3.5 h-3.5 text-muted-foreground" />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Market Overview
          </h2>
        </div>
        <div className="flex-1 px-4 py-2">
          <DetailRow icon={Building2} label="Exchange" value={asset.exchange} />
          <DetailRow
            icon={Globe}
            label="Asset Class"
            value={asset.asset_class.replace('_', ' ').toUpperCase()}
          />
          <DetailRow icon={Layers} label="Symbol" value={asset.symbol} />
          <DetailRow
            icon={Calendar}
            label="Listed Date"
            value={
              asset.created_at
                ? new Date(asset.created_at).toLocaleDateString()
                : 'N/A'
            }
          />
        </div>
      </section>

      {/* Trading Permissions Panel */}
      <section className="flex flex-col bg-background">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/80">
          <Check className="w-3.5 h-3.5 text-muted-foreground" />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Trading Permissions
          </h2>
        </div>
        <div className="flex-1 p-4 space-y-2">
          <StatusItem
            value={asset.tradable}
            label="Tradable"
            description="Available for trading"
          />
          <StatusItem
            value={asset.fractionable}
            label="Fractionable"
            description="Supports fractional shares"
          />
          <StatusItem
            value={asset.shortable}
            label="Shortable"
            description="Available for short selling"
          />
        </div>
      </section>

      {/* Margin Requirements Panel */}
      <section className="flex flex-col bg-background">
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/80">
          <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
          <h2 className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Margin Requirements
          </h2>
        </div>
        <div className="flex-1 p-4">
          {asset.marginable ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-3 py-2 border border-border/80 rounded-none bg-background">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Marginable Status
                </span>
                <span className="inline-flex items-center border rounded-none border-emerald-600/40 dark:border-emerald-400/40 bg-background px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Enabled
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Maintenance
                  </span>
                  <span className="font-mono tabular-nums text-[12px] font-bold text-foreground">
                    {asset.maintenance_margin_requirement
                      ? `${(asset.maintenance_margin_requirement * 100).toFixed(0)}%`
                      : 'N/A'}
                  </span>
                </div>
                <div className="w-full h-1.5 overflow-hidden rounded-none bg-muted">
                  <div
                    className="h-full bg-foreground"
                    style={{
                      width: `${(asset.maintenance_margin_requirement || 0) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-px border border-border/80 bg-border/80">
                <div className="p-3 bg-background">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                    Initial Long
                  </p>
                  <p className="text-base font-bold font-mono tabular-nums text-foreground">
                    {asset.margin_requirement_long || 'N/A'}
                  </p>
                </div>
                <div className="p-3 bg-background">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                    Initial Short
                  </p>
                  <p className="text-base font-bold font-mono tabular-nums text-foreground">
                    {asset.margin_requirement_short || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <AlertTriangle className="w-6 h-6 mb-2 text-amber-600/70 dark:text-amber-400/70" />
              <p className="font-mono text-[11px] uppercase tracking-wider">
                Not available on margin
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
