import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import ExpenseDetails from '@/components/ExpenseDetails';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useExpense, useExpensesStore } from '@/store/useExpensesStore';

export default function ExpenseRoute() {
  const { id, from, category } = useLocalSearchParams<{
    id: string;
    from?: string;
    category?: string;
  }>();
  const theme = useTheme();
  const router = useRouter();
  const expense = useExpense(typeof id === 'string' ? id : '');
  const expenses = useExpensesStore((state) => state.expenses);
  const status = useExpensesStore((state) => state.status);
  const errorMessage = useExpensesStore((state) => state.errorMessage);
  const load = useExpensesStore((state) => state.load);
  const relatedExpenses = expense ? expenses.filter((item) => item.category === expense.category && item.id !== expense.id) : [];
  const categoryName = typeof category === 'string' ? category.trim() : '';
  const originNote = from === 'filter'
    ? categoryName ? `Opened from the ${categoryName} filter` : 'Opened from a category filter'
    : undefined;

  function goBackToList() {
    router.dismissTo('/');
  }

  return (
    <>
      <Stack.Screen options={{
        title: status === 'ready' ? expense?.name ?? 'Expense not found' : 'Expense Details',
        headerRight: status === 'ready' && expense ? () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Edit expense"
            onPress={() => router.push({ pathname: '/edit-expense/[id]', params: { id: expense.id } })}
            style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
            <Text style={[styles.editText, { color: theme.primary }]}>✎ Edit</Text>
          </Pressable>
        ) : undefined,
      }} />
      {status === 'idle' || status === 'loading' ? (
        <View style={[styles.state, { backgroundColor: theme.background }]} accessibilityState={{ busy: true }}>
          <ActivityIndicator color={theme.primary} />
          <Text style={[styles.message, { color: theme.muted }]}>Loading expense...</Text>
        </View>
      ) : status === 'error' ? (
        <View style={[styles.state, { backgroundColor: theme.background }]}>
          <Text accessibilityRole="alert" style={[styles.message, { color: theme.text }]}>{errorMessage || 'Could not load expense.'}</Text>
          <Pressable accessibilityRole="button" onPress={() => void load()} style={[styles.retry, { backgroundColor: theme.primary }]}>
            <Text style={[styles.retryText, { color: theme.onPrimary }]}>Try Again</Text>
          </Pressable>
        </View>
      ) : expense ? (
        <ExpenseDetails
          expense={expense}
          relatedExpenses={relatedExpenses}
          originNote={originNote}
          onBack={goBackToList}
        />
      ) : (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
          <EmptyState
            title="Expense not found"
            message="We couldn't find an expense with this ID."
          />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: Spacing.md },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing.md },
  message: { fontSize: FontSize.body, textAlign: 'center' },
  retry: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  retryText: { fontSize: FontSize.body, fontWeight: '600' },
  edit: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.sm },
  editText: { fontSize: FontSize.body, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
