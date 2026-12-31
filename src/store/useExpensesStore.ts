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

export const useExpensesStore = create<ExpensesState>()(persist((set, get) => {
  async function saveExpenses(expenses: Expense[]) {
    const previousExpenses = get().expenses;
    try {
      await set({ expenses });
    } catch (error) {
      if (get().expenses === expenses) {
        try {
          await set({ expenses: previousExpenses });
        } catch {
          // Preserve the original write error for the caller.
        }
      }
      throw error;
    }
  }

  return {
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
      await saveExpenses([created, ...get().expenses]);
      return created;
    },
    updateExpense: async (id, input) => {
      if (!get().hydrated) throw new Error('Expenses are not ready.');
      const existing = get().expenses.find((expense) => expense.id === id);
      if (!existing) throw new Error('Expense not found.');
      const updated: Expense = { ...existing, ...input, id: existing.id };
      if (input.description === undefined) delete updated.description;
      await saveExpenses(get().expenses.map((expense) => expense.id === id ? updated : expense));
      return updated;
    },
    deleteExpense: async (id) => {
      if (!get().hydrated) throw new Error('Expenses are not ready.');
      await saveExpenses(get().expenses.filter((expense) => expense.id !== id));
    },
  };
}, {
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

export async function resetExpenses() {
  if (!useExpensesStore.getState().hydrated) throw new Error('Expenses are not ready.');
  const previousExpenses = useExpensesStore.getState().expenses;

  // Zustand's clearStorage does not return the removal promise in this version.
  // Await the scoped removal so a failed clear cannot be reported as a successful reset.
  await AsyncStorage.removeItem('spendwise-expenses');
  try {
    await useExpensesStore.setState({ expenses: sampleExpenses.map((expense) => ({ ...expense })) });
  } catch (error) {
    // Restore the in-memory data and make a best effort to restore it on disk as well.
    try {
      await useExpensesStore.setState({ expenses: previousExpenses });
    } catch {
      // The original write error is reported to the caller.
    }
    throw error;
  }
}

export function useExpense(id: string): Expense | undefined {
  return useExpensesStore((state) => state.expenses.find((expense) => expense.id === id));
}
