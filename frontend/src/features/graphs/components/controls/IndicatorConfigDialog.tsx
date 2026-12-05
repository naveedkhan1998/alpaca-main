/**
 * IndicatorConfigDialog Component
 *
 * A bottom drawer for configuring indicator parameters.
 * Uses Drawer for a mobile-feel bottom sheet experience on all devices.
 */

import React, { useState, useEffect } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RotateCcw } from 'lucide-react';
import type {
  IndicatorInstance,
  IndicatorDefinition,
  NumericParameter,
  ColorParameter,
  SelectParameter,
  BooleanParameter,
  IndicatorConfig,
} from '../../lib/indicators/types';
import { getDefaultConfig } from '../../lib/indicators';

interface IndicatorConfigDialogProps {
  /** The indicator instance being configured */
  instance: IndicatorInstance | null;
  /** The indicator definition */
  definition: IndicatorDefinition | null;
  /** Whether the drawer is open */
  isOpen: boolean;
  /** Callback to close the drawer */
  onClose: () => void;
  /** Callback to save changes */
  onSave: (instanceId: string, config: IndicatorConfig) => void;
}

const IndicatorConfigDialog: React.FC<IndicatorConfigDialogProps> = ({
  instance,
  definition,
  isOpen,
  onClose,
  onSave,
}) => {
  const [localConfig, setLocalConfig] = useState<IndicatorConfig>({});

  // Initialize local config when drawer opens
  useEffect(() => {
    if (instance && isOpen) {
      setLocalConfig({ ...instance.config });
    }
  }, [instance, isOpen]);

  if (!instance || !definition) return null;

  const handleSave = () => {
    onSave(instance.instanceId, localConfig);
    onClose();
  };

  const handleReset = () => {
    const defaultConfig = getDefaultConfig(instance.indicatorId);
    setLocalConfig(defaultConfig as IndicatorConfig);
  };

  const updateValue = (key: string, value: number | string | boolean) => {
    setLocalConfig(prev => ({ ...prev, [key]: value }));
  };

  // Render a numeric parameter with slider
  const renderNumericParam = (param: NumericParameter) => {
    const value = (localConfig[param.key] as number) ?? param.default;
    const isFloat = param.step < 1;

    return (
      <div key={param.key} className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <Label
              htmlFor={param.key}
              className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-foreground"
            >
              {param.label}
            </Label>
            {param.description && (
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {param.description}
              </p>
            )}
          </div>
          <div className="text-right">
            <span className="text-sm font-mono font-bold tabular-nums text-foreground">
              {isFloat ? value.toFixed(1) : value}
            </span>
          </div>
        </div>
        <Slider
          id={param.key}
          min={param.min}
          max={param.max}
          step={param.step}
          value={[value]}
          onValueChange={([v]) => updateValue(param.key, v)}
          className="w-full"
        />
        <div className="flex justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
          <span>{param.min}</span>
          <span>{param.max}</span>
        </div>
      </div>
    );
  };

  // Render a color parameter
  const renderColorParam = (param: ColorParameter) => {
    const value = (localConfig[param.key] as string) ?? param.default;

    return (
      <div key={param.key} className="space-y-1.5">
        <Label
          htmlFor={param.key}
          className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
        >
          {param.label}
        </Label>
        <div className="flex items-center gap-2.5">
          <Input
            id={param.key}
            type="color"
            value={value}
            onChange={e => updateValue(param.key, e.target.value)}
            className="w-9 h-7 rounded-none border border-border cursor-pointer p-0.5 bg-background shadow-none"
          />
          <span className="text-xs uppercase text-foreground font-mono tabular-nums">
            {value}
          </span>
          <div
            className="w-6 h-6 border border-border rounded-none"
            style={{ backgroundColor: value }}
          />
        </div>
      </div>
    );
  };

  // Render a select parameter
  const renderSelectParam = (param: SelectParameter) => {
    const value = (localConfig[param.key] as string) ?? param.default;

    return (
      <div key={param.key} className="space-y-1.5">
        <Label
          htmlFor={param.key}
          className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-muted-foreground"
        >
          {param.label}
        </Label>
        <Select value={value} onValueChange={v => updateValue(param.key, v)}>
          <SelectTrigger
            id={param.key}
            className="h-8 rounded-none border-border bg-background shadow-none font-mono text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-none border-border bg-background shadow-none">
            {param.options.map(opt => (
              <SelectItem
                key={opt.value}
                value={opt.value}
                className="rounded-none font-mono text-xs"
              >
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  // Render a boolean parameter
  const renderBooleanParam = (param: BooleanParameter) => {
    const value = (localConfig[param.key] as boolean) ?? param.default;

    return (
      <div key={param.key} className="flex items-center justify-between py-1.5">
        <div>
          <Label
            htmlFor={param.key}
            className="text-xs font-mono font-bold uppercase tracking-wider text-foreground"
          >
            {param.label}
          </Label>
          {param.description && (
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {param.description}
            </p>
          )}
        </div>
        <Switch
          id={param.key}
          checked={value}
          onCheckedChange={v => updateValue(param.key, v)}
        />
      </div>
    );
  };

  // Group parameters by type for better organization
  const numericParams = definition.parameters.filter(p => p.type === 'number');
  const colorParams = definition.parameters.filter(p => p.type === 'color');
  const selectParams = definition.parameters.filter(p => p.type === 'select');
  const booleanParams = definition.parameters.filter(p => p.type === 'boolean');

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="max-h-[85dvh] rounded-none border-t border-border bg-background shadow-none">
        <DrawerHeader className="text-left border-b border-border/80 px-5 py-3">
          <DrawerTitle className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
            {definition.name} Settings
          </DrawerTitle>
          <DrawerDescription className="text-[11px] font-mono text-muted-foreground">
            Configure indicator parameters
          </DrawerDescription>
        </DrawerHeader>

        <ScrollArea className="max-h-[50dvh] px-5 py-4">
          <div className="space-y-5 pr-2">
            {/* Numeric parameters */}
            {numericParams.length > 0 && (
              <div className="space-y-4">
                {numericParams.map(param =>
                  renderNumericParam(param as NumericParameter)
                )}
              </div>
            )}

            {/* Select parameters */}
            {selectParams.length > 0 && (
              <div className="space-y-4">
                {selectParams.map(param =>
                  renderSelectParam(param as SelectParameter)
                )}
              </div>
            )}

            {/* Boolean parameters */}
            {booleanParams.length > 0 && (
              <div className="space-y-2 border-t border-border/80 pt-4">
                {booleanParams.map(param =>
                  renderBooleanParam(param as BooleanParameter)
                )}
              </div>
            )}

            {/* Color parameters */}
            {colorParams.length > 0 && (
              <div className="space-y-3 border-t border-border/80 pt-4">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                  Colors
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {colorParams.map(param =>
                    renderColorParam(param as ColorParameter)
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="border-t border-border/80 pt-4">
              <p className="text-[11px] font-mono text-muted-foreground">
                {definition.description}
              </p>
            </div>
          </div>
        </ScrollArea>

        <DrawerFooter className="border-t border-border/80 px-5 py-3">
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={handleReset}
              className="h-8 gap-1.5 rounded-none border-border font-mono text-[10.5px] uppercase tracking-wider shadow-none"
              type="button"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default
            </Button>
            <Button
              onClick={handleSave}
              type="button"
              className="h-8 w-full sm:w-auto rounded-none font-mono text-[10.5px] font-bold uppercase tracking-wider shadow-none"
            >
              Apply Changes
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default IndicatorConfigDialog;
