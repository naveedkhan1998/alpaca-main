/**
 * IndicatorSelector Component
 *
 * A modal-based UI for browsing, searching, and adding indicators.
 * Uses Dialog for a centered modal experience styled in Signal-First Quant.
 */

import React, { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  HiSearch,
  HiPlus,
  HiTrash,
  HiCog,
  HiChartPie,
  HiTrendingUp,
  HiViewGrid,
  HiChartBar,
  HiChartSquareBar,
} from 'react-icons/hi';
import {
  getIndicatorsGrouped,
  type IndicatorDefinition,
  type IndicatorId,
  type IndicatorGroup,
  type IndicatorInstance,
} from '../../lib/indicators';

interface IndicatorSelectorProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback to close the modal */
  onClose: () => void;
  /** Currently active indicator instances */
  activeInstances: IndicatorInstance[];
  /** Callback to add an indicator */
  onAddIndicator: (indicatorId: IndicatorId) => void;
  /** Callback to remove an indicator instance */
  onRemoveIndicator: (instanceId: string) => void;
  /** Callback to open settings for an instance */
  onOpenSettings: (instanceId: string) => void;
}

// Icon mapping for indicator groups
const GROUP_ICONS: Record<string, React.ReactNode> = {
  'Moving Averages': <HiTrendingUp className="w-3.5 h-3.5" />,
  'Volatility Bands': <HiViewGrid className="w-3.5 h-3.5" />,
  Momentum: <HiChartPie className="w-3.5 h-3.5" />,
  Volatility: <HiChartSquareBar className="w-3.5 h-3.5" />,
  Volume: <HiChartBar className="w-3.5 h-3.5" />,
};

const IndicatorSelector: React.FC<IndicatorSelectorProps> = ({
  isOpen,
  onClose,
  activeInstances,
  onAddIndicator,
  onRemoveIndicator,
  onOpenSettings,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'overlay' | 'panel'>(
    'all'
  );

  // Get grouped indicators
  const indicatorGroups = useMemo(() => getIndicatorsGrouped(), []);

  // Filter groups based on active tab and search query
  const filteredGroups = useMemo((): IndicatorGroup[] => {
    let groups: IndicatorGroup[] = indicatorGroups;

    // Filter by category
    if (activeTab !== 'all') {
      groups = groups.filter((g: IndicatorGroup) => g.category === activeTab);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      groups = groups
        .map((group: IndicatorGroup) => ({
          ...group,
          indicators: group.indicators.filter(
            (ind: IndicatorDefinition) =>
              ind.name.toLowerCase().includes(query) ||
              ind.shortName.toLowerCase().includes(query) ||
              ind.description.toLowerCase().includes(query)
          ),
        }))
        .filter((group: IndicatorGroup) => group.indicators.length > 0);
    }

    return groups;
  }, [indicatorGroups, activeTab, searchQuery]);

  // Get count of active instances for an indicator type
  const getInstanceCount = (indicatorId: IndicatorId): number => {
    return activeInstances.filter(inst => inst.indicatorId === indicatorId)
      .length;
  };

  // Get instances of a specific indicator type
  const getInstancesOfType = (
    indicatorId: IndicatorId
  ): IndicatorInstance[] => {
    return activeInstances.filter(inst => inst.indicatorId === indicatorId);
  };

  // Render a single indicator item
  const renderIndicatorItem = (indicator: IndicatorDefinition) => {
    const instanceCount = getInstanceCount(indicator.id);
    const instances = getInstancesOfType(indicator.id);
    const hasInstances = instanceCount > 0;

    return (
      <div
        key={indicator.id}
        className={`py-2.5 px-4 border-b border-border/50 transition-colors ${
          hasInstances
            ? 'border-l-2 border-l-foreground bg-muted/20'
            : 'hover:bg-muted/20'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 font-mono">
              <span className="font-bold text-xs text-foreground">
                {indicator.name}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {indicator.shortName}
              </span>
              {hasInstances && (
                <span className="text-[10px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  ×{instanceCount}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
              {indicator.description}
            </p>
          </div>
          <Button
            variant={hasInstances ? 'outline' : 'ghost'}
            size="sm"
            className="h-7 w-7 p-0 rounded-none border border-border/80 text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
            onClick={() => onAddIndicator(indicator.id)}
            aria-label={`Add ${indicator.name}`}
          >
            <HiPlus className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Show active instances */}
        {instances.length > 0 && (
          <div className="mt-2 pt-2 border-t border-border/50 space-y-1">
            {instances.map(instance => {
              const config = instance.config;
              const label =
                instance.label ||
                `${indicator.shortName}(${config.period || ''})`;

              return (
                <div
                  key={instance.instanceId}
                  className="flex items-center justify-between font-mono text-[10.5px] py-0.5"
                >
                  <span className="text-foreground/90">{label}</span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-none text-muted-foreground hover:text-foreground hover:bg-transparent"
                      onClick={() => onOpenSettings(instance.instanceId)}
                      aria-label={`Configure ${label}`}
                    >
                      <HiCog className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-none text-muted-foreground hover:text-destructive hover:bg-transparent"
                      onClick={() => onRemoveIndicator(instance.instanceId)}
                      aria-label={`Remove ${label}`}
                    >
                      <HiTrash className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Render a group of indicators
  const renderGroup = (group: IndicatorGroup) => {
    const icon = GROUP_ICONS[group.name] || (
      <HiChartPie className="w-3.5 h-3.5" />
    );

    return (
      <div key={`${group.category}-${group.name}`}>
        <div className="flex items-center gap-2 px-4 py-1.5 border-b border-border/80 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/15">
          {icon}
          <span>{group.name}</span>
          <span className="ml-auto text-[9.5px] font-normal opacity-75">
            {group.category}
          </span>
        </div>
        <div>{group.indicators.map(ind => renderIndicatorItem(ind))}</div>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0 gap-0 rounded-none border border-border bg-background shadow-none !grid-rows-[auto_auto_auto_1fr_auto] grid overflow-hidden">
        <DialogHeader className="px-4 py-3 border-b border-border/80 text-left">
          <DialogTitle className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-foreground">
            <HiChartPie className="w-4 h-4" />
            <span>Indicators</span>
            {activeInstances.length > 0 && (
              <span className="text-[10.5px] font-mono tabular-nums text-emerald-600 dark:text-emerald-400 ml-1">
                {activeInstances.length} active
              </span>
            )}
          </DialogTitle>
          <DialogDescription className="text-[11px] font-mono text-muted-foreground">
            Add technical indicators to your chart
          </DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="px-4 py-2 border-b border-border/80">
          <div className="relative">
            <HiSearch className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search indicators..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="h-7 pl-6 pr-0 rounded-none border-0 bg-transparent shadow-none font-mono text-xs focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
        </div>

        {/* Borderless underlined category tabs */}
        <div
          className="flex items-center h-8 gap-4 px-4 border-b border-border/80 font-mono text-[10.5px]"
          role="tablist"
          aria-label="Indicator categories"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'overlay', label: 'Overlay' },
              { id: 'panel', label: 'Panel' },
            ] as const
          ).map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`h-full rounded-none uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-foreground text-foreground font-bold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Indicator list */}
        <ScrollArea className="min-h-0">
          <div className="pb-2">
            {filteredGroups.length > 0 ? (
              filteredGroups.map(group => renderGroup(group))
            ) : (
              <div className="text-center text-muted-foreground py-10 font-mono">
                <HiSearch className="w-6 h-6 mx-auto mb-2 opacity-40" />
                <p className="text-xs">No indicators found</p>
                {searchQuery && (
                  <Button
                    variant="link"
                    size="sm"
                    className="rounded-none font-mono text-xs"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear search
                  </Button>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Footer with clear all */}
        {activeInstances.length > 0 && (
          <div className="border-t border-border/80 px-4 py-2 flex-shrink-0 flex justify-end">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-none font-mono text-[10.5px] font-bold uppercase tracking-wider text-destructive hover:underline cursor-pointer py-1"
              onClick={() => {
                activeInstances.forEach(inst =>
                  onRemoveIndicator(inst.instanceId)
                );
              }}
            >
              <HiTrash className="w-3.5 h-3.5" />
              Clear all indicators
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default IndicatorSelector;
