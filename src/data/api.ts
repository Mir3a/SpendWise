import type { Expense } from '@/types';
import { expenses as mockExpenses } from './expenses';

const expenses = [...mockExpenses];
const listeners = new Set<() => void>();
let nextId = 1;

export function subscribeToExpenseCount(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getExpenseCount(): number {
  return expenses.length;
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function fetchExpenses(
  options: { fail?: boolean } = {}
): Promise<Expense[]> {
  await wait(800);

  if (options.fail) {
    throw new Error('Could not load expenses');
  }

  return [...expenses];
}

export async function saveExpense(input: Omit<Expense, 'id'>): Promise<Expense> {
  await wait(600);
  let id: string;
  do {
    id = `expense-new-${nextId++}`;
  } while (expenses.some((expense) => expense.id === id));
  const expense: Expense = { ...input, id };
  expenses.unshift(expense);
  listeners.forEach((listener) => listener());
  return expense;
}

export function getExpense(id: string): Expense | undefined {
  return expenses.find((expense) => expense.id === id);
}

export function getRelatedExpenses(expense: Expense): Expense[] {
  return expenses.filter((item) => item.category === expense.category && item.id !== expense.id);
}
