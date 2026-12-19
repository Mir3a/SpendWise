import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import ExpenseForm from '@/components/ExpenseForm';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useExpense, useExpensesStore } from '@/store/useExpensesStore';
import { toEditableExpense, toFormValues } from '@/utils/expenseForm';
import type { ExpenseFormValues } from '@/utils/validateExpense';

export default function EditExpenseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const updateExpense = useExpensesStore((state) => state.updateExpense);
  const expense = useExpense(typeof id === 'string' ? id : '');
  const status = useExpensesStore((state) => state.status);
  const errorMessage = useExpensesStore((state) => state.errorMessage);
  const load = useExpensesStore((state) => state.load);
  function closeModal() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }
  async function submit(values: ExpenseFormValues) {
    if (!expense) throw new Error('Expense not found.');
    await updateExpense(expense.id, toEditableExpense(values));
  }
  if (status === 'idle' || status === 'loading') {
    return (
      <View style={[styles.state, { backgroundColor: theme.background }]} accessibilityState={{ busy: true }}>
        <ActivityIndicator color={theme.primary} />
        <Text style={[styles.message, { color: theme.muted }]}>Loading expense...</Text>
      </View>
    );
  }
  if (status === 'error') {
    return (
      <View style={[styles.state, { backgroundColor: theme.background }]}>
        <Text accessibilityRole="alert" style={[styles.message, { color: theme.text }]}>{errorMessage || 'Could not load expense.'}</Text>
        <Pressable accessibilityRole="button" onPress={() => void load()} style={[styles.button, { backgroundColor: theme.primary }]}>
          <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Try Again</Text>
        </Pressable>
      </View>
    );
  }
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
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing.md },
  message: { fontSize: FontSize.body, textAlign: 'center' },
  button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.md, padding: Spacing.md },
  buttonText: { fontSize: FontSize.body, fontWeight: '600' },
});
