import React from 'react';
import Link from 'next/link';
import { UserButton } from '@clerk/nextjs';
import { Sparkles, History, CreditCard, LayoutDashboard, Settings } from 'lucide-react';
import { CreditsProvider } from '@/components/dashboard/CreditsProvider';
import CreditsDisplay from '@/components/dashboard/CreditsDisplay';
import ThemeToggle from '@/components/dashboard/ThemeToggle';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <CreditsProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 w-full border-b border-slate-800 bg-slate-900/60 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 group-hover:scale-105 transition-transform">
                <Sparkles className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
                BGremover
              </span>
            </Link>

            {/* Middle Nav Items */}
            <nav className="flex items-center gap-1 sm:gap-2 bg-slate-100 dark:bg-slate-950/40 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95"
              >
                <LayoutDashboard className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span>Workspace</span>
              </Link>
              <Link
                href="/dashboard/history"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95"
              >
                <History className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span>History</span>
              </Link>

              <Link
                href="/dashboard/billing"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95"
              >
                <CreditCard className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span>Pricing</span>
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all active:scale-95"
              >
                <Settings className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <span>Settings</span>
              </Link>
            </nav>

            {/* Right section: Credits Display & User Menu */}
            <div className="flex items-center gap-3">
              <CreditsDisplay />
              <ThemeToggle />
              <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-9 w-9 rounded-xl border border-slate-300 dark:border-slate-700 hover:scale-105 transition-transform"
                  }
                }}
              />
            </div>

          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-start">
          {children}
        </main>
      </div>
    </CreditsProvider>
  );
}
