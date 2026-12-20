import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { deleteExpense as deleteExpenseApi, fetchExpenses, saveExpense, updateExpense as updateExpenseApi } from '@/data/api';
import type { Expense } from '@/types';
import type { EditableExpenseFields } from '@/utils/expenseForm';

export type LoadStatus = 'idle' | 'loading' | 'error' | 'ready';

type ExpensesState = {
  expenses: Expense[];
  hydrated: boolean;
  status: LoadStatus;
  errorMessage: string | null;
  load: () => Promise<void>;
  refresh: () => Promise<void>;
  addExpense: (input: Omit<Expense, 'id'>) => Promise<Expense>;
  updateExpense: (id: string, input: EditableExpenseFields) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
};

let mutationVersion = 0;
let pendingFetch: Promise<{ expenses: Expense[]; version: number }> | undefined;

function fetchOnce(): Promise<{ expenses: Expense[]; version: number }> {
  if (!pendingFetch) {
    const version = mutationVersion;
    pendingFetch = fetchExpenses().then((expenses) => ({ expenses, version }))
      .finally(() => { pendingFetch = undefined; });
  }
  return pendingFetch;
}

export const useExpensesStore = create<ExpensesState>()(persist((set, get) => ({
  expenses: [],
  hydrated: false,
  status: 'idle',
  errorMessage: null,
  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', errorMessage: null });
    try {
      let result;
      do { result = await fetchOnce(); } while (result.version !== mutationVersion);
      set({ expenses: [...result.expenses], status: 'ready', errorMessage: null });
    } catch (error) {
      set({
        status: 'error',
        errorMessage: error instanceof Error && error.message ? error.message : 'Could not load expenses',
      });
    }
  },
  refresh: async () => {
    let result;
    do { result = await fetchOnce(); } while (result.version !== mutationVersion);
    set({ expenses: [...result.expenses] });
  },
  addExpense: async (input) => {
    const created = await saveExpense(input);
    mutationVersion++;
    set((state) => ({ expenses: [created, ...state.expenses.filter((expense) => expense.id !== created.id)] }));
    return created;
  },
  updateExpense: async (id, input) => {
    const updated = await updateExpenseApi(id, input);
    mutationVersion++;
    set((state) => ({ expenses: state.expenses.map((expense) => expense.id === id ? updated : expense) }));
    return updated;
  },
  deleteExpense: async (id) => {
    await deleteExpenseApi(id);
    mutationVersion++;
    set((state) => ({ expenses: state.expenses.filter((expense) => expense.id !== id) }));
  },
}), {
  name: 'spendwise-expenses',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({ expenses: state.expenses }),
  version: 1,
}));

export function useExpense(id: string): Expense | undefined {
  return useExpensesStore((state) => state.expenses.find((expense) => expense.id === id));
}
