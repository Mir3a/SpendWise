import { createContext, useCallback, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

import { useSettingsStore } from '@/store/useSettingsStore';

export type Currency = 'BAM' | 'EUR';

type SettingsContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  toggleCurrency: () => void;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const currency = useSettingsStore((state) => state.currency);
  const setCurrency = useSettingsStore((state) => state.setCurrency);
  const toggleCurrency = useCallback(() => {
    const current = useSettingsStore.getState().currency;
    setCurrency(current === 'BAM' ? 'EUR' : 'BAM');
  }, [setCurrency]);
  const value = useMemo(() => ({ currency, setCurrency, toggleCurrency }), [currency, setCurrency, toggleCurrency]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error('useSettings must be used within SettingsProvider');
  return settings;
}
