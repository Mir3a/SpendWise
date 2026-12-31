import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import ExpenseForm from '@/components/ExpenseForm';
import ExpenseHydrationState from '@/components/ExpenseHydrationState';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useExpense, useExpensesStore } from '@/store/useExpensesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { toEditableExpense, toFormValues } from '@/utils/expenseForm';
import type { ExpenseFormValues } from '@/utils/validateExpense';

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const updateExpense = useExpensesStore((state) => state.updateExpense);
  const expense = useExpense(typeof id === 'string' ? id : '');
  const hydrated = useExpensesStore((state) => state.hydrated);
  const settingsHydrated = useSettingsStore((state) => state.hydrated);
  function closeModal() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }
  async function submit(values: ExpenseFormValues) {
    if (!expense) throw new Error('Expense not found.');
    await updateExpense(expense.id, toEditableExpense(values));
  }
  if (!hydrated || !settingsHydrated) return <ExpenseHydrationState />;
  if (!expense) {
    return (
      <View style={[styles.screen, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ title: 'Edit Expense' }} />
        <EmptyState title="Expense not found" message="This expense could not be found." />
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')}
          style={[styles.button, { backgroundColor: theme.primary }]}>
          <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Back to Expenses</Text>
        </Pressable>
      </View>
    );
  }
  return <ExpenseForm key={expense.id} initialValues={toFormValues(expense)} title="Edit Expense"
    submitLabel="Save Changes" onSubmit={submit} onCancel={closeModal} onSuccess={closeModal} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: Spacing.lg },
  button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, padding: Spacing.md },
  buttonText: { fontSize: FontSize.body, fontWeight: '600' },
});
