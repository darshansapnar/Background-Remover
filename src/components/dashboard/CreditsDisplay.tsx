'use client';

import React from 'react';
import { useCredits } from './CreditsProvider';
import { Coins, Plus, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function CreditsDisplay() {
  const { credits, loading } = useCredits();

  return (
    <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl shadow-inner shadow-indigo-500/5">
      <Coins className="h-4.5 w-4.5 text-indigo-400" />
      <span className="text-xs sm:text-sm font-bold text-indigo-200">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin inline text-indigo-400" />
        ) : (
          `${credits} credits`
        )}
      </span>
      <Link
        href="/dashboard/billing"
        className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 hover:bg-indigo-500 text-white transition-colors ml-1 active:scale-90"
        title="Purchase credits"
      >
        <Plus className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
