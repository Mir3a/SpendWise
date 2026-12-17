import type { Expense } from '@/types';
import { parseExpenseAmount } from '@/utils/validateExpense';
import type { ExpenseFormValues } from '@/utils/validateExpense';

export type EditableExpenseFields = Pick<Expense, 'name' | 'amount' | 'category' | 'date' | 'description'>;

export function localDate(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export function toFormValues(expense: Expense): ExpenseFormValues {
  return {
    name: expense.name,
    amount: String(expense.amount),
    category: expense.category,
    date: expense.date,
    description: expense.description ?? '',
    addDescription: Boolean(expense.description?.trim()),
  };
}

export function toEditableExpense(values: ExpenseFormValues): EditableExpenseFields {
  const amount = parseExpenseAmount(values.amount);
  if (amount === undefined || amount <= 0 || !values.category) {
    throw new Error('Invalid expense values.');
  }
  return {
    name: values.name.trim(), amount, category: values.category, date: values.date.trim(),
    description: values.addDescription ? values.description.trim() : undefined,
  };
}
