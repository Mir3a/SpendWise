import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import ExpenseDetails from '@/components/ExpenseDetails';
import ExpenseHydrationState from '@/components/ExpenseHydrationState';
import { FontSize, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useExpense, useExpensesStore } from '@/store/useExpensesStore';
import { useSettingsStore } from '@/store/useSettingsStore';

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
  const hydrated = useExpensesStore((state) => state.hydrated);
  const settingsHydrated = useSettingsStore((state) => state.hydrated);
  const relatedExpenses = expense ? expenses.filter((item) => item.category === expense.category && item.id !== expense.id) : [];
  const categoryName = typeof category === 'string' ? category.trim() : '';
  const originNote = from === 'filter'
    ? categoryName ? `Opened from the ${categoryName} filter` : 'Opened from a category filter'
    : undefined;

  function goBackToList() {
    router.dismissTo('/');
  }

  if (!hydrated || !settingsHydrated) return <ExpenseHydrationState />;

  return (
    <>
      <Stack.Screen options={{
        title: expense?.name ?? 'Expense not found',
        headerRight: expense ? () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Edit expense"
            onPress={() => router.push({ pathname: '/edit-expense/[id]', params: { id: expense.id } })}
            style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
            <Text style={[styles.editText, { color: theme.primary }]}>✎ Edit</Text>
          </Pressable>
        ) : undefined,
      }} />
      {expense ? (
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
  edit: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.sm },
  editText: { fontSize: FontSize.body, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
