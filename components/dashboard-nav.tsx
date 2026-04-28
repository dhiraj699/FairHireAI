'use client';

import { useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function DashboardNav() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push('/');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <nav className="border-b border-border bg-gradient-to-r from-sidebar to-sidebar/80 sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center text-accent font-bold text-lg">
              ⚖
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold text-sidebar-foreground">FairHire</span>
              <span className="text-xs text-sidebar-foreground/70">AI</span>
            </div>
          </Link>
          <div className="flex gap-6">
            <Link href="/dashboard" className="text-sm font-medium text-sidebar-foreground hover:text-accent transition-colors">
              Job Listings
            </Link>
            <Link href="/dashboard/candidates" className="text-sm font-medium text-sidebar-foreground hover:text-accent transition-colors">
              Candidates
            </Link>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={handleLogout}
          disabled={loggingOut}
          className="text-sidebar-foreground hover:text-accent hover:bg-sidebar-accent/20"
        >
          {loggingOut ? 'Signing out...' : 'Sign Out'}
        </Button>
      </div>
    </nav>
  );
}
