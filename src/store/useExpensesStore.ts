import { create } from 'zustand';

import { fetchExpenses } from '@/data/api';
import type { Expense } from '@/types';

export type LoadStatus = 'idle' | 'loading' | 'error' | 'ready';

type ExpensesState = {
  expenses: Expense[];
  status: LoadStatus;
  errorMessage: string | null;
  load: () => Promise<void>;
};

export const useExpensesStore = create<ExpensesState>()((set, get) => ({
  expenses: [],
  status: 'idle',
  errorMessage: null,
  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', errorMessage: null });
    try {
      const expenses = await fetchExpenses();
      set({ expenses: [...expenses], status: 'ready', errorMessage: null });
    } catch (error) {
      set({
        status: 'error',
        errorMessage: error instanceof Error && error.message ? error.message : 'Could not load expenses',
      });
    }
  },
}));
