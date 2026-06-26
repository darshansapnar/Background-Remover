'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getUserCreditsAction } from '@/app/actions/imageActions';
import { toast } from 'sonner';

interface CreditsContextProps {
  credits: number;
  loading: boolean;
  refreshCredits: () => Promise<void>;
  deductCredit: () => void;
}

const CreditsContext = createContext<CreditsContextProps | undefined>(undefined);

export function CreditsProvider({ children }: { children: React.ReactNode }) {
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshCredits = useCallback(async () => {
    try {
      const res = await getUserCreditsAction();
      if (res.success && res.data) {
        setCredits(res.data.balance);
      } else {
        console.error('Failed to load credit balance:', res.error);
      }
    } catch (err) {
      console.error('Error refreshing credits:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const deductCredit = useCallback(() => {
    setCredits((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  return (
    <CreditsContext.Provider value={{ credits, loading, refreshCredits, deductCredit }}>
      {children}
    </CreditsContext.Provider>
  );
}

export function useCredits() {
  const context = useContext(CreditsContext);
  if (context === undefined) {
    throw new Error('useCredits must be used within a CreditsProvider');
  }
  return context;
}
