import type React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, User, LogIn } from 'lucide-react';
import { marketNavItems } from './AppSidebar';

interface MobileTabBarProps {
  onSearch: () => void;
  isAuthenticated: boolean;
  onLogin: () => void;
}

const tabClasses =
  'relative flex flex-1 flex-col items-center justify-center gap-1 rounded-none py-1.5 font-mono text-[9.5px] uppercase tracking-wider transition-colors';

export const MobileTabBar: React.FC<MobileTabBarProps> = ({
  onSearch,
  isAuthenticated,
  onLogin,
}) => {
  const location = useLocation();

  const isActive = (path: string) =>
    path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(path);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex h-[--mobile-nav-height] items-stretch border-t border-border/80 bg-background px-1 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {marketNavItems.map(item => {
        const active = isActive(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={active ? 'page' : undefined}
            className={`${tabClasses} ${
              active
                ? 'font-bold text-foreground'
                : 'font-medium text-muted-foreground hover:text-foreground'
            }`}
          >
            <span
              aria-hidden
              className={`absolute inset-x-3 top-0 h-[2px] bg-foreground transition-opacity ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <item.icon className="h-4 w-4" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={onSearch}
        className={`${tabClasses} font-medium text-muted-foreground hover:text-foreground`}
      >
        <Search className="h-4 w-4" />
        <span>Search</span>
      </button>

      {isAuthenticated ? (
        <Link
          to="/profile"
          aria-current={isActive('/profile') ? 'page' : undefined}
          className={`${tabClasses} ${
            isActive('/profile')
              ? 'font-bold text-foreground'
              : 'font-medium text-muted-foreground hover:text-foreground'
          }`}
        >
          <span
            aria-hidden
            className={`absolute inset-x-3 top-0 h-[2px] bg-foreground transition-opacity ${
              isActive('/profile') ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <User className="h-4 w-4" />
          <span>Profile</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={onLogin}
          className={`${tabClasses} font-bold text-amber-600 dark:text-amber-400`}
        >
          <LogIn className="h-4 w-4" />
          <span>Log in</span>
        </button>
      )}
    </nav>
  );
};

export default MobileTabBar;
