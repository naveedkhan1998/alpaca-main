import type React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toast } from 'sonner';
import {
  TrendingUp,
  BarChart3,
  Mail,
  User,
  Settings,
  LogOut,
  LogIn,
  ChevronsUpDown,
  Github,
  PanelLeftClose,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  getCurrentToken,
  getIsGuest,
  getLoggedInUser,
  logOut,
  setGuestMode,
} from 'src/features/auth/authSlice';
import HealthStatus from './HealthStatus';
import { removeToken } from '@/api/auth';
import SidebarFooterContent from './SidebarFooterContent';
import { clearGuestMode } from '@/lib/guestMode';
import { useGetWatchListsQuery } from '@/api/watchlistService';

export const marketNavItems = [
  {
    path: '/',
    label: 'Watchlists',
    icon: TrendingUp,
    description: 'Track instruments',
  },
  {
    path: '/instruments',
    label: 'Instruments',
    icon: BarChart3,
    description: 'Browse assets',
  },
];

export const systemNavItems = [
  {
    path: '/accounts',
    label: 'Accounts',
    icon: Settings,
    description: 'Broker connections',
  },
  {
    path: '/contact',
    label: 'Support',
    icon: Mail,
    description: 'Help & contact',
  },
];

export const AppSidebar: React.FC<React.ComponentProps<typeof Sidebar>> = ({
  ...props
}) => {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(getLoggedInUser);
  const access_token = useAppSelector(getCurrentToken);
  const isGuest = useAppSelector(getIsGuest);
  const { state, toggleSidebar } = useSidebar();

  const collapsed = state === 'collapsed';
  const isAuthenticated = Boolean(access_token);

  // Cached by RTK Query — the watchlists page already requests this.
  const { data: watchlists } = useGetWatchListsQuery(
    {},
    { skip: !isAuthenticated }
  );

  const navCounts: Record<string, number | undefined> = {
    '/': watchlists?.count,
  };

  const signOut = () => {
    removeToken();
    clearGuestMode();
    dispatch(setGuestMode(false));
    dispatch(logOut());
    window.location.reload();
    toast.success('Logged Out Successfully');
  };

  const handleLogin = () => {
    clearGuestMode();
    dispatch(setGuestMode(false));
    window.location.href = '/login';
  };

  if (!access_token && !isGuest) return null;

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : isAuthenticated
      ? 'U'
      : 'G';

  const renderNavGroup = (label: string, items: typeof marketNavItems) => (
    <SidebarGroup key={label} className="px-0 py-1.5">
      <SidebarGroupLabel className="h-6 px-3 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-0">
          {items.map(item => {
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            const count = navCounts[item.path];
            return (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={{
                    children: (
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-xs font-bold">
                          {item.label}
                        </span>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {item.description}
                        </span>
                      </div>
                    ),
                  }}
                  className={`group/nav relative h-8 rounded-none border-l-2 px-3 text-[12px] transition-colors ${
                    isActive
                      ? 'border-foreground bg-muted/25 font-bold text-foreground'
                      : 'border-transparent font-medium text-muted-foreground hover:bg-muted/20 hover:text-foreground'
                  }`}
                >
                  <Link
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex items-center gap-2.5"
                  >
                    <item.icon
                      className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                        isActive
                          ? 'text-foreground'
                          : 'text-muted-foreground group-hover/nav:text-foreground'
                      }`}
                    />
                    <span className="truncate font-mono tracking-tight">
                      {item.label}
                    </span>
                  </Link>
                </SidebarMenuButton>
                {typeof count === 'number' && count > 0 && (
                  <SidebarMenuBadge className="pointer-events-none right-2.5 h-4 min-w-4 justify-center rounded-none px-1 font-mono text-[10px] tabular-nums text-muted-foreground peer-data-[size=default]/menu-button:top-1/2 peer-data-[size=default]/menu-button:-translate-y-1/2 peer-data-[active=true]/menu-button:font-bold peer-data-[active=true]/menu-button:text-foreground">
                    {count > 99 ? '99+' : count}
                  </SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-r border-border/80 bg-background"
      {...props}
    >
      <SidebarHeader className="h-10 justify-center border-b border-border/80 px-2">
        <div className="flex items-center gap-1">
          <SidebarMenu className="min-w-0 flex-1">
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="Alpaca Terminal"
                className="h-8 rounded-none hover:bg-muted/25"
              >
                <Link to="/" className="flex items-center gap-2.5">
                  <span className="brand-mark flex size-6 shrink-0 items-center justify-center rounded-none font-mono text-[12px] font-black leading-none">
                    A
                  </span>
                  {!collapsed && (
                    <span className="flex min-w-0 flex-col text-left leading-tight">
                      <span className="truncate font-mono text-[11px] font-black uppercase tracking-wider text-foreground">
                        Alpaca
                      </span>
                      <span className="truncate font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                        Terminal
                      </span>
                    </span>
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>

          {/* In-place collapse control, so the action lives where the rail is */}
          {!collapsed && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Collapse sidebar"
                  className="flex size-7 shrink-0 items-center justify-center rounded-none text-muted-foreground transition-colors hover:bg-muted/30 hover:text-foreground"
                >
                  <PanelLeftClose className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="flex items-center gap-2 rounded-none font-mono text-[11px]"
              >
                Collapse
                <kbd className="rounded-none border border-border bg-muted/40 px-1 font-mono text-[10px]">
                  ⌘B
                </kbd>
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="py-1">
        {renderNavGroup('Market', marketNavItems)}
        <SidebarSeparator className="mx-0 bg-border/60" />
        {renderNavGroup('System', systemNavItems)}
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-border/80 p-2">
        <HealthStatus compact={collapsed} />

        {!collapsed && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                className="h-7 rounded-none px-2 text-[10.5px] text-muted-foreground hover:bg-muted/25 hover:text-foreground"
              >
                <a
                  href="https://github.com/naveedkhan1998/alpaca-main"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-2"
                >
                  <Github className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-mono uppercase tracking-[0.12em]">
                    Open source
                  </span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}

        {isAuthenticated ? (
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="h-10 rounded-none border border-border/80 px-2 hover:bg-muted/25 data-[state=open]:bg-muted/30"
                  >
                    <Avatar className="size-6 rounded-none border border-border">
                      <AvatarFallback className="rounded-none bg-foreground font-mono text-[10px] font-black text-background">
                        {userInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-1 flex-col text-left leading-tight">
                      <span className="truncate font-mono text-[11px] font-bold text-foreground">
                        {user?.name || 'User'}
                      </span>
                      <span className="truncate font-mono text-[10px] text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-none border border-border bg-background shadow-none"
                  side="top"
                  align="start"
                  sideOffset={6}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-2.5 py-2 text-left">
                      <Avatar className="size-6 rounded-none border border-border">
                        <AvatarFallback className="rounded-none bg-foreground font-mono text-[10px] font-black text-background">
                          {userInitials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-mono text-[11px] font-bold text-foreground">
                          {user?.name || 'User'}
                        </span>
                        <span className="truncate font-mono text-[10px] text-muted-foreground">
                          {user?.email}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/80" />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="rounded-none">
                      <Link
                        to="/profile"
                        className="flex cursor-pointer items-center gap-2 font-mono text-xs"
                      >
                        <User className="h-3.5 w-3.5" />
                        <span>Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-none">
                      <Link
                        to="/accounts"
                        className="flex cursor-pointer items-center gap-2 font-mono text-xs"
                      >
                        <Settings className="h-3.5 w-3.5" />
                        <span>Accounts</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator className="bg-border/80" />
                  <DropdownMenuItem
                    onClick={signOut}
                    className="cursor-pointer rounded-none font-mono text-xs text-rose-600 focus:text-rose-600 dark:text-rose-400 dark:focus:text-rose-400"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                onClick={handleLogin}
                tooltip="Log in"
                className="h-10 rounded-none border border-border/80 border-l-2 border-l-amber-500 bg-background px-2 hover:bg-muted/25"
              >
                <div className="flex size-6 shrink-0 items-center justify-center rounded-none border border-border bg-muted/30">
                  <LogIn className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col text-left leading-tight">
                  <span className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
                    Guest
                  </span>
                  <span className="truncate font-mono text-[10px] text-muted-foreground">
                    Log in for full access
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}

        <SidebarFooterContent />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
};

export default AppSidebar;
