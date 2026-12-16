import type { ExpenseCategory } from '@/types';

export const expenseCategories = [
  'Groceries', 'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Other',
] as const satisfies readonly ExpenseCategory[];

export type ExpenseFormValues = {
  name: string;
  amount: string;
  category: ExpenseCategory | '';
  date: string;
  description: string;
  addDescription: boolean;
};

export type ExpenseFormErrors = {
  name?: string;
  amount?: string;
  category?: string;
  date?: string;
  description?: string;
};

export function parseExpenseAmount(amount: string): number | undefined {
  const normalized = amount.trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return undefined;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : undefined;
}

export function validateExpense(values: ExpenseFormValues, todayDate: string): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};
  if (!values.name.trim()) errors.name = 'Enter an expense name.';

  const amount = parseExpenseAmount(values.amount);
  if (!values.amount.trim()) errors.amount = 'Enter an amount.';
  else if (amount === undefined) errors.amount = 'Enter a valid amount with up to two decimal places.';
  else if (amount <= 0) errors.amount = 'Amount must be greater than zero.';

  if (!expenseCategories.some((category) => category === values.category)) {
    errors.category = 'Select a category.';
  }

  const date = values.date.trim();
  if (!date) {
    errors.date = 'Enter a date.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = 'Use the YYYY-MM-DD format.';
  } else {
    const [year, month, day] = date.split('-').map(Number);
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysPerMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysPerMonth[month - 1]) {
      errors.date = 'Enter a valid calendar date.';
    } else if (date > todayDate) {
      errors.date = 'Date cannot be in the future.';
    }
  }

  if (values.addDescription && !values.description.trim()) {
    errors.description = 'Enter a description.';
  }
  return errors;
}
