import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export type Currency = 'BAM' | 'EUR';

type SettingsContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  toggleCurrency: () => void;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('BAM');
  const toggleCurrency = useCallback(() => {
    setCurrency((current) => current === 'BAM' ? 'EUR' : 'BAM');
  }, []);
  const value = useMemo(() => ({ currency, setCurrency, toggleCurrency }), [currency, toggleCurrency]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error('useSettings must be used within SettingsProvider');
  return settings;
}
