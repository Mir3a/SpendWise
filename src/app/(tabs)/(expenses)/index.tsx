import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import type { DimensionValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EmptyState from '@/components/EmptyState';
import ExpenseCard from '@/components/ExpenseCard';
import ExpenseHydrationState from '@/components/ExpenseHydrationState';
import FilterChip from '@/components/FilterChip';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';
import { useTheme } from '@/hooks/use-theme';
import { useExpensesStore } from '@/store/useExpensesStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { Expense, ExpenseCategory } from '@/types';
import { convertFromBam, currencyLabel, formatCurrency } from '@/utils/currency';

type ExpenseFilter = ExpenseCategory | 'All';
type SortOption = 'default' | 'newest' | 'highest';

const floatingButtonHeight = 56;

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'newest', label: 'Newest' },
  { value: 'highest', label: 'Highest Amount' },
];

const expenseFilters: ExpenseFilter[] = [
  'All',
  'Groceries',
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Other',
];

function ExpenseSeparator() {
  return <View style={styles.separator} />;
}

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { currency } = useSettings();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [hasMounted, setHasMounted] = useState(Platform.OS !== 'web');
  const [contentWidth, setContentWidth] = useState<number | null>(null);
  const expenses = useExpensesStore((state) => state.expenses);
  const hydrated = useExpensesStore((state) => state.hydrated);
  const settingsHydrated = useSettingsStore((state) => state.hydrated);
  const deleteExpense = useExpensesStore((state) => state.deleteExpense);
  const [filter, setFilter] = useState<ExpenseFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const deletingIds = useRef(new Set<string>());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydration requires a post-mount layout pass.
    setHasMounted(true);
  }, []);

  function confirmDelete(expense: Expense) {
    const message = `"${expense.name}" will be removed.`;
    const removeExpense = async () => {
      if (deletingIds.current.has(expense.id)) return;
      deletingIds.current.add(expense.id);
      try {
        await deleteExpense(expense.id);
      } catch (error) {
        console.error('Could not delete expense', error);
        if (Platform.OS === 'web') {
          if (typeof window !== 'undefined') window.alert('Could not delete expense. Please try again.');
        } else {
          Alert.alert('Could not delete expense', 'Please try again.');
        }
      } finally {
        deletingIds.current.delete(expense.id);
      }
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Delete expense?\n\n${message}`)) {
        void removeExpense();
      }
      return;
    }

    Alert.alert('Delete expense?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { void removeExpense(); } },
    ], { cancelable: true });
  }

  // Keep the server and first browser render identical before using viewport dimensions.
  const columns = !hasMounted ? 1 : width >= 900 ? 3 : width >= 600 ? 2 : 1;
  // Measure inside the list padding to account for a web scrollbar's width.
  const availableWidth = contentWidth ?? Math.max(0, width - 2 * Spacing.md);
  const cardWidth: DimensionValue = !hasMounted
    ? '100%'
    : Math.max(0, (availableWidth - (columns - 1) * Spacing.md) / columns);
  const visibleExpenses = filter === 'All'
    ? expenses
    : expenses.filter(expense => expense.category === filter);
  const sortedExpenses = [...visibleExpenses];
  if (sortBy === 'newest') {
    sortedExpenses.sort((a, b) => b.date.localeCompare(a.date));
  } else if (sortBy === 'highest') {
    sortedExpenses.sort((a, b) => b.amount - a.amount);
  }
  const totalSpending = expenses.reduce((total, expense) => total + expense.amount, 0);
  const categoryCount = new Set(expenses.map(expense => expense.category)).size;
  const average = expenses.length ? totalSpending / expenses.length : 0;
  // Native tabs handle Android's bottom inset; iOS may draw its tab bar over content.
  const floatingBottom = Platform.OS === 'ios' ? insets.bottom + 56 : Spacing.md;
  const summaries = [
    { label: 'Expenses', value: String(expenses.length) },
    { label: `Average (${currencyLabel(currency)})`, value: convertFromBam(average, currency).toFixed(2) },
    { label: 'Categories', value: String(categoryCount) },
  ];

  if (!hydrated || !settingsHydrated) return <ExpenseHydrationState />;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
    <FlatList
      key={columns}
      data={sortedExpenses}
      numColumns={columns}
      columnWrapperStyle={columns > 1 ? styles.columns : undefined}
      keyExtractor={(expense) => expense.id}
      renderItem={({ item }) => (
        <ExpenseCard
          expense={item}
          style={{ width: cardWidth }}
          onPress={() => router.push({
            pathname: '/expense/[id]',
            params: {
              id: item.id,
              ...(filter !== 'All' ? { from: 'filter', category: filter } : {}),
            },
          })}
          onLongPress={() => confirmDelete(item)}
        />
      )}
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: floatingBottom + floatingButtonHeight + Spacing.md }]}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={
        <View
          style={styles.dashboard}
          onLayout={({ nativeEvent }) => setContentWidth(nativeEvent.layout.width)}
        >
          <View style={styles.header}>
            <Text style={[styles.subtitle, { color: theme.muted }]}>Your spending overview</Text>
          </View>

          <View style={[styles.totalCard, { backgroundColor: theme.primary }]}>
            <Text style={[styles.totalLabel, { color: theme.onPrimary }]}>Total Spending</Text>
            <Text style={[styles.totalAmount, { color: theme.onPrimary }]} selectable>
              {formatCurrency(totalSpending, currency)}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            {summaries.map(({ label, value }) => (
              <View
                key={label}
                style={[styles.summaryBox, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Text style={[styles.summaryValue, { color: theme.text }]}>{value}</Text>
                <Text style={[styles.summaryLabel, { color: theme.muted }]}>{label}</Text>
              </View>
            ))}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filters}
            contentContainerStyle={styles.filterContent}
          >
            {expenseFilters.map(category => (
              <FilterChip
                key={category}
                label={category}
                selected={filter === category}
                onPress={() => setFilter(category)}
              />
            ))}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filters}
            contentContainerStyle={styles.filterContent}
            accessibilityLabel="Sort expenses"
          >
            {sortOptions.map(option => (
              <FilterChip
                key={option.value}
                label={option.label}
                selected={sortBy === option.value}
                onPress={() => setSortBy(option.value)}
              />
            ))}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
              Recent Expenses
            </Text>
            <Text style={[styles.expenseCount, { color: theme.muted }]}>
              {visibleExpenses.length} {visibleExpenses.length === 1 ? 'expense' : 'expenses'}
            </Text>
          </View>
        </View>
      }
      ListHeaderComponentStyle={styles.listHeader}
      ItemSeparatorComponent={ExpenseSeparator}
      ListEmptyComponent={
        <EmptyState
          title={filter === 'All' ? 'No expenses yet' : `No ${filter} expenses`}
          message={filter === 'All' ? 'Your expenses will appear here.' : 'Choose another category.'}
        />
      }
    />
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add expense"
      onPress={() => router.push('/add-expense')}
      style={({ pressed }) => [styles.floatingButton, { backgroundColor: theme.primary, bottom: floatingBottom }, pressed && styles.pressed]}
    >
      <Text style={[styles.floatingPlus, { color: theme.onPrimary }]}>+</Text>
      <Text style={[styles.floatingLabel, { color: theme.onPrimary }]}>Add Expense</Text>
    </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pressed: { opacity: 0.6 },
  floatingButton: {
    position: 'absolute', right: Spacing.md, height: floatingButtonHeight,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, borderRadius: Radius.pill,
    boxShadow: '0 3px 8px rgba(0, 0, 0, 0.2)', elevation: 5,
  },
  floatingPlus: { fontSize: FontSize.title, fontWeight: '700' },
  floatingLabel: { fontSize: FontSize.body, fontWeight: '700' },
  content: { flexGrow: 1, padding: Spacing.md },
  dashboard: { gap: Spacing.md },
  listHeader: { marginBottom: Spacing.md },
  separator: { height: Spacing.md },
  columns: { gap: Spacing.md },
  filters: { flexGrow: 0 },
  filterContent: { gap: Spacing.sm, paddingVertical: Spacing.xs },
  header: { gap: Spacing.xs, paddingVertical: Spacing.sm },
  subtitle: { fontSize: FontSize.body },
  totalCard: {
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  totalLabel: { fontSize: FontSize.body },
  totalAmount: { fontSize: FontSize.hero, fontWeight: '700', fontVariant: ['tabular-nums'] },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
  summaryBox: {
    flex: 1,
    minWidth: 0,
    padding: Spacing.sm,
    gap: Spacing.xs,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: { fontSize: FontSize.title, fontWeight: '700', textAlign: 'center', maxWidth: '100%' },
  summaryLabel: { fontSize: FontSize.small, textAlign: 'center', maxWidth: '100%' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  sectionTitle: { fontSize: FontSize.title, fontWeight: '700', flexShrink: 1 },
  expenseCount: { fontSize: FontSize.small },
});
