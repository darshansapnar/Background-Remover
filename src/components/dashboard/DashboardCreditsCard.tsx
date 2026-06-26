'use client';

import React from 'react';
import { useCredits } from './CreditsProvider';
import { Coins, Plus, Sparkles, ShieldAlert, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardCreditsCard() {
  const { credits, loading } = useCredits();

  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/10 backdrop-blur rounded-2xl shadow-sm flex flex-col justify-between h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Available Quota
          </CardTitle>
          <div className="h-7 w-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
            <Coins className="h-4 w-4" />
          </div>
        </div>
        
        {loading ? (
          <div className="py-2">
            <Skeleton className="h-8 w-28 bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : (
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {credits}
            </span>
            <span className="text-xs font-semibold text-slate-400">credits left</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        {/* Simple visual bar */}
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
            style={{ width: `${Math.min(100, (credits / 50) * 100)}%` }}
          />
        </div>

        {credits < 2 && !loading && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 flex gap-2 text-amber-500 text-[10px] leading-relaxed">
            <ShieldAlert className="h-4 w-4 flex-shrink-0" />
            <span>
              Your credit balance is low. Purchase more credits to prevent background removal service disruption.
            </span>
          </div>
        )}

        <div className="space-y-2 border-t border-slate-100 dark:border-slate-900 pt-3">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3 w-3 text-indigo-400" />
            <span>High-definition cutouts (PNG)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3 w-3 text-indigo-400" />
            <span>Priority pipeline acceleration</span>
          </div>
        </div>

        <Link 
          href="/dashboard/billing"
          className="w-full flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs h-9 transition-all active:scale-95 shadow-sm"
        >
          Get More Credits
          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
        </Link>

      </CardContent>
    </Card>
  );
}
