import { useRouter } from 'expo-router';

import ExpenseForm from '@/components/ExpenseForm';
import ExpenseHydrationState from '@/components/ExpenseHydrationState';
import { useExpensesStore } from '@/store/useExpensesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { localDate, toEditableExpense } from '@/utils/expenseForm';
import type { ExpenseFormValues } from '@/utils/validateExpense';

export default function AddExpenseScreen() {
  const router = useRouter();
  const addExpense = useExpensesStore((state) => state.addExpense);
  const hydrated = useExpensesStore((state) => state.hydrated);
  const settingsHydrated = useSettingsStore((state) => state.hydrated);
  function closeModal() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }
  async function submit(values: ExpenseFormValues) {
    const fields = toEditableExpense(values);
    await addExpense({ ...fields, photoUrl: `https://picsum.photos/seed/${fields.category.toLowerCase()}/600/400` });
  }
  if (!hydrated || !settingsHydrated) return <ExpenseHydrationState />;

  return (
    <ExpenseForm
      initialValues={{ name: '', amount: '', category: '', date: localDate(), description: '', addDescription: false }}
      title="Add Expense"
      submitLabel="Save Expense"
      onSubmit={submit}
      onCancel={closeModal}
      onSuccess={closeModal}
    />
  );
}
