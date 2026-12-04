import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import ExpenseDetails from '@/components/ExpenseDetails';
import { Spacing } from '@/constants/theme';
import { getExpense } from '@/data/api';
import { useTheme } from '@/hooks/use-theme';

export default function ExpenseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const expense = typeof id === 'string' ? getExpense(id) : undefined;

  function goBackToList() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: expense?.name ?? 'Expense not found' }} />
      {expense ? (
        <ExpenseDetails expense={expense} onBack={goBackToList} />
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
});
