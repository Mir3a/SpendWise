import type { Expense } from '@/types';
import { expenses } from './expenses';

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function fetchExpenses(
  options: { fail?: boolean } = {}
): Promise<Expense[]> {
  await wait(800);

  if (options.fail) {
    throw new Error('Could not load expenses');
  }

  return expenses;
}

export function getExpense(id: string): Expense | undefined {
  return expenses.find((expense) => expense.id === id);
}

export function getRelatedExpenses(expense: Expense): Expense[] {
  return expenses.filter((item) => item.category === expense.category && item.id !== expense.id);
}
