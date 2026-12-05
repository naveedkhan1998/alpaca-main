import type React from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Circle, Server, Zap, Activity } from 'lucide-react';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  selectHealthStatus,
  type HealthStatus,
} from 'src/features/health/healthSlice';
import { useAppSelector } from 'src/app/hooks';

const ServiceStatusItem = ({
  name,
  status,
}: {
  name: string;
  status: HealthStatus;
}) => {
  const formatServiceName = (name: string) => {
    return name
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getServiceIcon = (name: string) => {
    if (name.includes('database') || name.includes('db')) {
      return <Server className="w-3 h-3 shrink-0" />;
    }
    if (name.includes('cache') || name.includes('redis')) {
      return <Zap className="w-3 h-3 shrink-0" />;
    }
    return <Activity className="w-3 h-3 shrink-0" />;
  };

  const statusColor = {
    ok: 'text-emerald-600 dark:text-emerald-400',
    pending: 'text-amber-600 dark:text-amber-400',
    error: 'text-rose-600 dark:text-rose-400',
  };

  return (
    <div className="flex items-center justify-between px-2.5 py-1.5">
      <div className="flex items-center gap-2 text-muted-foreground">
        {getServiceIcon(name)}
        <span className="font-mono text-[11px]">{formatServiceName(name)}</span>
      </div>
      <Circle className={`h-2 w-2 fill-current ${statusColor[status]}`} />
    </div>
  );
};

const HealthStatusComponent: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const healthStatus = useAppSelector(selectHealthStatus);

  const getOverallStatus = (): HealthStatus => {
    const statuses = Object.values(healthStatus);
    if (statuses.length === 0) return 'pending';
    if (statuses.some(status => status === 'pending')) return 'pending';
    if (statuses.some(status => status === 'error')) return 'error';
    return 'ok';
  };

  const overallStatus = getOverallStatus();
  const serviceCount = Object.keys(healthStatus).length;
  const healthyCount = Object.values(healthStatus).filter(
    status => status === 'ok'
  ).length;
  const errorCount = Object.values(healthStatus).filter(
    status => status === 'error'
  ).length;

  const statusDotColor = {
    ok: 'bg-emerald-500',
    pending: 'bg-amber-500',
    error: 'bg-rose-500',
  };

  const statusText = {
    ok: 'All systems operational',
    pending: 'Checking services...',
    error: `${errorCount} service${errorCount !== 1 ? 's' : ''} down`,
  };

  if (compact) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <TooltipProvider>
            <Tooltip>
              <DropdownMenu>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      className="flex h-7 w-7 items-center justify-center rounded-none hover:bg-muted/25"
                      aria-label={`System status: ${overallStatus}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotColor[overallStatus]} ${overallStatus === 'pending' ? 'animate-pulse' : ''}`}
                      />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="rounded-none font-mono text-[11px]"
                >
                  <p>System Status</p>
                </TooltipContent>
                <DropdownMenuContent
                  className="min-w-56 rounded-none border border-border bg-background shadow-none"
                  side="right"
                  align="end"
                  sideOffset={8}
                >
                  <DropdownMenuLabel className="flex items-center justify-between px-2.5 py-1.5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground">
                      System Status
                    </span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusDotColor[overallStatus]}`}
                    />
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/80" />
                  <div className="px-2.5 py-1.5">
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {statusText[overallStatus]}
                    </p>
                  </div>
                  {serviceCount > 0 && (
                    <>
                      <DropdownMenuSeparator className="bg-border/80" />
                      {Object.entries(healthStatus)
                        .sort(([, a], [, b]) => {
                          const order = { error: 0, pending: 1, ok: 2 };
                          return order[a] - order[b];
                        })
                        .map(([name, status]) => (
                          <ServiceStatusItem
                            key={name}
                            name={name}
                            status={status}
                          />
                        ))}
                    </>
                  )}
                  {serviceCount > 0 && (
                    <>
                      <DropdownMenuSeparator className="bg-border/80" />
                      <div className="flex items-center gap-3 px-2.5 py-1.5 font-mono text-[10.5px] tabular-nums text-muted-foreground">
                        <span>{healthyCount} healthy</span>
                        {errorCount > 0 && (
                          <span className="text-rose-600 dark:text-rose-400">
                            {errorCount} error{errorCount !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </Tooltip>
          </TooltipProvider>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              className="h-7 rounded-none px-2 hover:bg-muted/25 data-[state=open]:bg-muted/30"
              aria-label={`System status: ${overallStatus}`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotColor[overallStatus]} ${overallStatus === 'pending' ? 'animate-pulse' : ''}`}
              />
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
                Status
              </span>
              <span className="ml-auto font-mono text-[10px] tabular-nums text-muted-foreground/70">
                {healthyCount}/{serviceCount}
              </span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-none border border-border bg-background shadow-none"
            side="top"
            align="start"
            sideOffset={4}
          >
            <DropdownMenuLabel className="flex items-center justify-between px-2.5 py-1.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-foreground">
                System Status
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${statusDotColor[overallStatus]}`}
              />
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border/80" />
            <div className="px-2.5 py-1.5">
              <p className="font-mono text-[11px] text-muted-foreground">
                {statusText[overallStatus]}
              </p>
            </div>
            {serviceCount > 0 && (
              <>
                <DropdownMenuSeparator className="bg-border/80" />
                {Object.entries(healthStatus)
                  .sort(([, a], [, b]) => {
                    const order = { error: 0, pending: 1, ok: 2 };
                    return order[a] - order[b];
                  })
                  .map(([name, status]) => (
                    <ServiceStatusItem key={name} name={name} status={status} />
                  ))}
              </>
            )}
            {serviceCount > 0 && (
              <>
                <DropdownMenuSeparator className="bg-border/80" />
                <div className="flex items-center gap-3 px-2.5 py-1.5 font-mono text-[10.5px] tabular-nums text-muted-foreground">
                  <span>{healthyCount} healthy</span>
                  {errorCount > 0 && (
                    <span className="text-rose-600 dark:text-rose-400">
                      {errorCount} error{errorCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default HealthStatusComponent;
