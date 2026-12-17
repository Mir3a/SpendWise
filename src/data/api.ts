import type { Expense } from '@/types';
import type { EditableExpenseFields } from '@/utils/expenseForm';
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

export async function updateExpense(id: string, input: EditableExpenseFields): Promise<Expense> {
  await wait(600);
  const index = expenses.findIndex((expense) => expense.id === id);
  if (index < 0) throw new Error('Expense not found.');
  const previous = expenses[index];
  const updated: Expense = { ...previous, ...input, id: previous.id };
  if (input.description === undefined) delete updated.description;
  expenses[index] = updated;
  return updated;
}

export async function deleteExpense(id: string): Promise<void> {
  await wait(600);
  const index = expenses.findIndex((expense) => expense.id === id);
  if (index < 0) throw new Error('Expense not found.');
  expenses.splice(index, 1);
  listeners.forEach((listener) => listener());
}

export function getExpense(id: string): Expense | undefined {
  return expenses.find((expense) => expense.id === id);
}

export function getRelatedExpenses(expense: Expense): Expense[] {
  return expenses.filter((item) => item.category === expense.category && item.id !== expense.id);
}
