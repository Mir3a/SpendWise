import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';

import EmptyState from '@/components/EmptyState';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';
import { useTheme } from '@/hooks/use-theme';
import { useExpensesStore } from '@/store/useExpensesStore';
import type { Expense, ExpenseCategory } from '@/types';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/format';

export default function StatisticsScreen() {
  const theme = useTheme();
  const { currency, setCurrency } = useSettings();
  const insets = useSafeAreaInsets();
  const { expenses, status } = useExpensesStore(useShallow((state) => ({
    expenses: state.expenses,
    status: state.status,
  })));
  const errorMessage = useExpensesStore((state) => state.errorMessage);
  const load = useExpensesStore((state) => state.load);

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const average = expenses.length ? total / expenses.length : 0;
  const categoryTotals = expenses.reduce((totals, expense) => {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
    return totals;
  }, new Map<ExpenseCategory, number>());
  const categories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
  const highestExpense = expenses.reduce<Expense | undefined>(
    (highest, expense) => !highest || expense.amount > highest.amount ? expense : highest,
    undefined
  );
  const statistics = [
    { label: 'Total Spending', value: formatCurrency(total, currency) },
    { label: 'Number of Expenses', value: String(expenses.length) },
    { label: 'Average Expense', value: formatCurrency(average, currency) },
    { label: 'Categories Used', value: String(categories.length) },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.xl + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: theme.text }]}>Spending Statistics</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>Understand where your money goes.</Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.heading}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Display Currency</Text>
            <Text style={[styles.label, { color: theme.muted }]}>Choose how your spending amounts are displayed.</Text>
          </View>
          <View style={styles.currencyRow}>
            <Text style={[styles.currencyChoice, { color: currency === 'BAM' ? theme.text : theme.muted }]}>KM (BAM)</Text>
            <Switch
              value={currency === 'EUR'}
              onValueChange={(enabled) => setCurrency(enabled ? 'EUR' : 'BAM')}
              accessibilityLabel="Display currency"
              accessibilityHint="Switch between BAM and EUR"
              trackColor={{ false: theme.border, true: theme.primary }}
              ios_backgroundColor={theme.border}
            />
            <Text style={[styles.currencyChoice, { color: currency === 'EUR' ? theme.text : theme.muted }]}>EUR (€)</Text>
          </View>
          <Text style={[styles.label, { color: theme.muted }]}>1 EUR = 1.95583 KM</Text>
        </View>

        {status === 'idle' || status === 'loading' ? (
          <View style={styles.state}>
            <ActivityIndicator color={theme.primary} />
            <Text style={[styles.subtitle, { color: theme.muted }]}>Loading spending data...</Text>
          </View>
        ) : status === 'error' ? (
          <View style={styles.state}>
            <Text accessibilityRole="alert" style={[styles.subtitle, { color: theme.text }]}>{errorMessage || 'Could not load spending data.'}</Text>
            <Pressable accessibilityRole="button" onPress={() => void load()}
              style={({ pressed }) => [styles.button, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
              <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Try Again</Text>
            </Pressable>
          </View>
        ) : expenses.length === 0 ? (
          <EmptyState title="No spending data yet" message="Add an expense to see your spending statistics." />
        ) : (
          <>
            <View style={styles.grid}>
              {statistics.map(({ label, value }) => (
                <View key={label} style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
                  <Text style={[styles.value, { color: theme.text }]} selectable>{value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Spending by Category</Text>
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                {categories.map(([category, amount]) => {
                  const percentage = total > 0 ? Math.min(100, Math.max(0, amount / total * 100)) : 0;
                  return (
                    <View key={category} style={styles.category}>
                      <View style={styles.categoryHeading}>
                        <Text style={[styles.categoryName, { color: theme.text }]}>{category}</Text>
                        <Text style={[styles.categoryAmount, { color: theme.text }]}>{formatCurrency(amount, currency)} · {percentage.toFixed(1)}%</Text>
                      </View>
                      <View accessibilityRole="progressbar" accessibilityLabel={`${category} share of spending`}
                        accessibilityValue={{ min: 0, max: 100, now: Math.round(percentage) }}
                        style={[styles.track, { backgroundColor: theme.border }]}>
                        <View style={[styles.fill, { backgroundColor: theme.primary, width: `${percentage}%` }]} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {highestExpense && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Highest Expense</Text>
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.expenseName, { color: theme.text }]}>{highestExpense.name}</Text>
                  <Text style={[styles.label, { color: theme.muted }]}>{highestExpense.category} · {formatDate(highestExpense.date)}</Text>
                  <Text style={[styles.value, { color: theme.text }]}>{formatCurrency(highestExpense.amount, currency)}</Text>
                  <Link href={{ pathname: '/expense/[id]', params: { id: highestExpense.id } }} withAnchor asChild>
                    <Pressable accessibilityRole="link" style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
                      <Text style={[styles.linkText, { color: theme.primary }]}>View Expense Details</Text>
                    </Pressable>
                  </Link>
                </View>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md },
  body: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: Spacing.lg },
  heading: { gap: Spacing.xs },
  title: { fontSize: FontSize.hero, fontWeight: '700' },
  subtitle: { fontSize: FontSize.body },
  state: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md, paddingVertical: Spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  summaryCard: { flexBasis: '48%', flexGrow: 1, minWidth: 0, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md, gap: Spacing.xs },
  label: { fontSize: FontSize.small },
  value: { fontSize: FontSize.title, fontWeight: '700', fontVariant: ['tabular-nums'] },
  section: { gap: Spacing.sm },
  sectionTitle: { fontSize: FontSize.title, fontWeight: '700' },
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md, gap: Spacing.md },
  currencyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  currencyChoice: { fontSize: FontSize.body, fontWeight: '600', flexShrink: 1 },
  category: { gap: Spacing.sm },
  categoryHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm },
  categoryName: { fontSize: FontSize.body, fontWeight: '600', flexShrink: 1 },
  categoryAmount: { fontSize: FontSize.small, flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.pill },
  expenseName: { fontSize: FontSize.body, fontWeight: '700' },
  link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  linkText: { fontSize: FontSize.body, fontWeight: '600', textDecorationLine: 'underline' },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  buttonText: { fontSize: FontSize.body, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
