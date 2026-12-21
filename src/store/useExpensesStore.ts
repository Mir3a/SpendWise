import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { sampleExpenses } from '@/data/sample-expenses';
import type { Expense } from '@/types';
import type { EditableExpenseFields } from '@/utils/expenseForm';

type ExpensesState = {
  expenses: Expense[];
  hydrated: boolean;
  addExpense: (input: Omit<Expense, 'id'>) => Promise<Expense>;
  updateExpense: (id: string, input: EditableExpenseFields) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
};

// Keep read errors outside the persisted store: updating persisted state would write to storage.
export const useExpenseHydrationError = create<{ failed: boolean }>(() => ({ failed: false }));

export const useExpensesStore = create<ExpensesState>()(persist((set, get) => ({
  expenses: [...sampleExpenses],
  hydrated: false,
  addExpense: async (input) => {
    if (!get().hydrated) throw new Error('Expenses are not ready.');
    const baseId = String(Date.now());
    let id = baseId;
    let suffix = 1;
    const existingIds = new Set(get().expenses.map((expense) => expense.id));
    while (existingIds.has(id)) id = `${baseId}-${suffix++}`;
    const created: Expense = { ...input, id };
    set((state) => ({ expenses: [created, ...state.expenses] }));
    return created;
  },
  updateExpense: async (id, input) => {
    if (!get().hydrated) throw new Error('Expenses are not ready.');
    const existing = get().expenses.find((expense) => expense.id === id);
    if (!existing) throw new Error('Expense not found.');
    const updated: Expense = { ...existing, ...input, id: existing.id };
    if (input.description === undefined) delete updated.description;
    set((state) => ({ expenses: state.expenses.map((expense) => expense.id === id ? updated : expense) }));
    return updated;
  },
  deleteExpense: async (id) => {
    if (!get().hydrated) throw new Error('Expenses are not ready.');
    set((state) => ({ expenses: state.expenses.filter((expense) => expense.id !== id) }));
  },
}), {
  name: 'spendwise-expenses',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({ expenses: state.expenses }),
  version: 1,
  onRehydrateStorage: () => (_state, error) => {
    if (error) {
      useExpenseHydrationError.setState({ failed: true });
      return;
    }
    useExpenseHydrationError.setState({ failed: false });
    useExpensesStore.setState({ hydrated: true });
  },
}));

export function retryExpenseHydration() {
  useExpenseHydrationError.setState({ failed: false });
  void useExpensesStore.persist.rehydrate();
}

export function useExpense(id: string): Expense | undefined {
  return useExpensesStore((state) => state.expenses.find((expense) => expense.id === id));
}
