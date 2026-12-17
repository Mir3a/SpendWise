import { useRouter } from 'expo-router';

import ExpenseForm from '@/components/ExpenseForm';
import { saveExpense } from '@/data/api';
import { localDate, toEditableExpense } from '@/utils/expenseForm';
import type { ExpenseFormValues } from '@/utils/validateExpense';

export default function AddExpenseScreen() {
  const router = useRouter();
  function closeModal() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }
  async function submit(values: ExpenseFormValues) {
    const fields = toEditableExpense(values);
    await saveExpense({ ...fields, photoUrl: `https://picsum.photos/seed/${fields.category.toLowerCase()}/600/400` });
  }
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
