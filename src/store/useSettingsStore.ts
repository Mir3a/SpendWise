import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Currency } from '@/context/SettingsContext';

type SettingsState = {
  currency: Currency;
  hydrated: boolean;
  setCurrency: (currency: Currency) => void;
};

export const useSettingsHydrationError = create<{ failed: boolean }>(() => ({ failed: false }));

export const useSettingsStore = create<SettingsState>()(persist((set, get) => ({
  currency: 'BAM',
  hydrated: false,
  setCurrency: (currency) => {
    if (!get().hydrated || get().currency === currency) return;
    const previous = get().currency;
    void Promise.resolve(set({ currency })).catch((error: unknown) => {
      console.error('Could not save currency preference', error);
      if (get().currency === currency) {
        void Promise.resolve(set({ currency: previous })).catch(() => {});
      }
    });
  },
}), {
  name: 'spendwise-settings',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({ currency: state.currency }),
  version: 1,
  onRehydrateStorage: () => (_state, error) => {
    if (error) {
      useSettingsHydrationError.setState({ failed: true });
      return;
    }
    useSettingsHydrationError.setState({ failed: false });
    void Promise.resolve(useSettingsStore.setState({ hydrated: true })).catch((writeError: unknown) => {
      console.error('Could not save currency preference', writeError);
    });
  },
}));

export function retrySettingsHydration() {
  useSettingsHydrationError.setState({ failed: false });
  void useSettingsStore.persist.rehydrate();
}
