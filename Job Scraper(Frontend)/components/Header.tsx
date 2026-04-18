'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Activity, LogOut } from 'lucide-react';
import { HealthIndicator } from './ui/HealthIndicator';
import { Button } from './ui/Button';
import { useAuth } from '@/contexts/AuthContext';

export function Header() {
  const router = useRouter();
  const { isAuthenticated, logout, isLoading } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-slate-700" />
          <span className="text-xl font-semibold text-slate-900">Job Scraper</span>
        </Link>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Activity className="h-4 w-4" />
            <span className="hidden sm:inline">Status:</span>
          </div>
          <HealthIndicator />
          {!isLoading && (
            isAuthenticated ? (
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </Button>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm">Login</Button>
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
