import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import EmptyState from '@/components/EmptyState';
import { FontSize, Spacing } from '@/constants/theme';
import { getExpense } from '@/data/api';
import { useTheme } from '@/hooks/use-theme';

export default function ExpenseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const expense = typeof id === 'string' ? getExpense(id) : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {expense ? (
        <Text style={[styles.title, { color: theme.text }]}>{expense.name}</Text>
      ) : (
        <EmptyState
          title="Expense not found"
          message="We couldn't find an expense with this ID."
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: Spacing.md },
  title: { fontSize: FontSize.title },
});
