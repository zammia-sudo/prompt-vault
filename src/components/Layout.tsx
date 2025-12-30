import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const { aiSettings } = useApp();

  const navigation = [
    { name: 'Home', path: '/' },
    { name: 'Tools', path: '/tools' },
    { name: 'Vault', path: '/vault' },
    { name: 'Settings', path: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-display font-bold tracking-tight">
              Prompt Vault
            </h1>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* API Status */}
            {aiSettings.isConfigured && (
              <div className="flex items-center gap-2">
                <Badge
                  variant={aiSettings.isConnected ? 'default' : 'destructive'}
                  className="flex items-center gap-1.5 px-3 py-1"
                >
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full',
                      aiSettings.isConnected ? 'bg-green-500' : 'bg-red-500'
                    )}
                  />
                  {aiSettings.isConnected ? 'Online' : 'Offline'}
                </Badge>
                <span className="text-sm text-muted-foreground font-mono">
                  {aiSettings.model}
                </span>
              </div>
            )}

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="transition-transform duration-200 hover:rotate-180"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="max-w-[1280px] mx-auto px-6">
          <div className="flex items-center gap-8 -mb-px">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'relative py-3 text-sm font-medium transition-colors',
                  location.pathname === item.path
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {item.name}
                {location.pathname === item.path && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-primary rounded-t-sm" />
                )}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="pt-[120px] pb-16">
        <div className="max-w-[1280px] mx-auto px-6">
          {children}
        </div>
      </main>
    </div>
  );
}
