import React, { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Search, Info } from 'lucide-react';
import { AppSidebar } from './AppSidebar';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { AssetSearch } from './AssetSearch';
import { ModeToggle } from './ModeToggle';
import { MobileTabBar } from './MobileTabBar';
import { useIsMobile } from '@/hooks/useMobile';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  getCurrentToken,
  getIsGuest,
  setGuestMode,
} from 'src/features/auth/authSlice';
import { clearGuestMode } from '@/lib/guestMode';

interface PageLayoutProps {
  children?: React.ReactNode;
  header?: React.ReactNode;
  subheader?: React.ReactNode;
  actions?: React.ReactNode;
  title?: string;
  className?: string;
  contentClassName?: string;
  variant?: 'default' | 'clean' | 'full-width';
}

export const PageHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <h1
    className={`font-mono text-sm font-black uppercase tracking-wider text-foreground sm:text-base ${className}`}
  >
    {children}
  </h1>
);

export const PageSubHeader: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <p
    className={`max-w-2xl font-mono text-[11px] text-muted-foreground ${className}`}
  >
    {children}
  </p>
);

export const PageActions: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>
    {children}
  </div>
);

export const PageContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <main className={`w-full flex-1 ${className}`}>{children}</main>
);

const extractTextContent = (element: React.ReactNode): string => {
  if (typeof element === 'string') return element;
  if (typeof element === 'number') return element.toString();
  if (React.isValidElement(element)) {
    const propsChildren = (element.props as { children?: React.ReactNode })
      .children;
    if (!propsChildren) return '';
    if (typeof propsChildren === 'string') return propsChildren;
    if (typeof propsChildren === 'number') return propsChildren.toString();
    if (Array.isArray(propsChildren)) {
      return propsChildren
        .map((child: React.ReactNode) => extractTextContent(child))
        .filter(Boolean)
        .join(' ');
    }
    return extractTextContent(propsChildren);
  }
  return '';
};

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  header,
  subheader,
  actions,
  title,
  className = '',
  contentClassName = '',
  variant = 'default',
}) => {
  const extracted = header ? extractTextContent(header).trim() : '';
  const pageTitle = title || extracted || 'Alpaca Trading';
  const isMobile = useIsMobile();
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector(getCurrentToken);
  const isGuest = useAppSelector(getIsGuest);
  const [isAssetSearchOpen, setIsAssetSearchOpen] = useState(false);
  const showSidebarLayout = Boolean(accessToken || isGuest);

  const isFullWidth = variant === 'full-width';

  // Tablets get the collapsed icon rail by default so content keeps its width.
  const defaultSidebarOpen =
    typeof window === 'undefined' ? true : window.innerWidth >= 1280;

  // Full-width pages (charts) go edge-to-edge; everything else is measured
  // against a readable column that still fills ultrawide displays.
  const containerClasses = isFullWidth
    ? 'w-full px-2 sm:px-3 lg:px-4'
    : 'mx-auto w-full max-w-[--content-max] px-3 sm:px-5 lg:px-6';

  const handleLogin = () => {
    clearGuestMode();
    dispatch(setGuestMode(false));
    window.location.href = '/login';
  };

  const guestBanner = isGuest ? (
    <div className="mb-4 flex flex-col gap-3 rounded-none border border-border/80 border-l-2 border-l-amber-500 bg-background px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="space-y-0.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
            Guest mode
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            Read-only access. Log in to save watchlists, sync assets, and enable
            live updates.
          </p>
        </div>
      </div>
      <Button
        size="sm"
        className="h-7 shrink-0 rounded-none px-3 font-mono text-[11px] font-bold uppercase tracking-wider"
        onClick={handleLogin}
      >
        Log in
      </Button>
    </div>
  ) : null;

  const pageIntro = (header || subheader || actions) && (
    <div className="mb-4 flex flex-col gap-3 border-b border-border/80 pb-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
      <div className="min-w-0 flex-1 space-y-1">
        {header}
        {subheader}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );

  const body = (
    <div
      className={`${containerClasses} ${
        isFullWidth ? 'py-2 sm:py-3' : 'py-4 sm:py-5 lg:py-6'
      }`}
    >
      {guestBanner}
      {pageIntro}
      <div className={contentClassName}>{children}</div>
    </div>
  );

  // Unauthenticated: no rail, no chrome — just the page on the shell backdrop.
  if (!showSidebarLayout) {
    return (
      <>
        <Helmet key={pageTitle}>
          <title>{pageTitle} - Alpaca Trading</title>
        </Helmet>
        <div
          className={`app-shell flex min-h-[100dvh] flex-col bg-background ${className}`}
        >
          <div className="h-[1px] w-full shrink-0 bg-border/80" />
          <div className="flex-1">{body}</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet title={`${pageTitle} - Alpaca Trading`} key={pageTitle} />
      <SidebarProvider defaultOpen={defaultSidebarOpen}>
        <AppSidebar />
        <SidebarInset
          className={`app-shell min-h-[100dvh] bg-background ${className}`}
        >
          <header className="sticky top-0 z-20 flex h-10 shrink-0 items-center gap-2 border-b border-border/80 bg-background px-3 sm:px-4">
            <SidebarTrigger className="size-7 shrink-0 rounded-none text-muted-foreground hover:bg-muted/30 hover:text-foreground" />
            <Separator
              orientation="vertical"
              className="mr-1 h-4 bg-border/80"
            />

            <h2 className="min-w-0 flex-1 truncate font-mono text-[11px] font-bold uppercase tracking-wider text-foreground">
              {pageTitle}
            </h2>

            <Button
              variant="ghost"
              size="sm"
              aria-label="Search assets"
              className="hidden h-7 min-w-[200px] justify-start gap-2 rounded-none border border-border/80 bg-background px-2.5 font-mono text-[11px] font-normal text-muted-foreground hover:border-foreground/40 hover:bg-muted/20 hover:text-foreground sm:inline-flex lg:min-w-[240px]"
              onClick={() => setIsAssetSearchOpen(true)}
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search assets…</span>
              <kbd className="ml-auto inline-flex items-center gap-0.5 rounded-none border border-border/80 bg-muted/30 px-1 py-0.5 font-mono text-[9.5px] text-muted-foreground">
                ⌘K
              </kbd>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Search assets"
              className="size-7 shrink-0 rounded-none text-muted-foreground hover:bg-muted/30 hover:text-foreground sm:hidden"
              onClick={() => setIsAssetSearchOpen(true)}
            >
              <Search className="h-3.5 w-3.5" />
            </Button>

            <ModeToggle />
          </header>

          <AssetSearch
            open={isAssetSearchOpen}
            onOpenChange={(open: boolean) => setIsAssetSearchOpen(open)}
            isMobile={isMobile}
          />

          {/* Bottom padding clears the mobile tab bar */}
          <div className="flex-1 pb-[--mobile-nav-height] md:pb-0">{body}</div>

          <MobileTabBar
            onSearch={() => setIsAssetSearchOpen(true)}
            isAuthenticated={Boolean(accessToken)}
            onLogin={handleLogin}
          />
        </SidebarInset>
      </SidebarProvider>
    </>
  );
};

export default PageLayout;
