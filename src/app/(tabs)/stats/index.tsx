import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { fetchExpenses } from '@/data/api';
import { useTheme } from '@/hooks/use-theme';
import type { Expense, ExpenseCategory } from '@/types';
import { formatDate } from '@/utils/format';

export default function StatisticsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [attempt, setAttempt] = useState(0);
  const hasLoaded = useRef(false);

  useFocusEffect(useCallback(() => {
    // Re-run this load when the user retries after an error.
    void attempt;
    let active = true;
    async function load() {
      try {
        const result = await fetchExpenses();
        if (active) {
          setExpenses(result);
          hasLoaded.current = true;
          setStatus('ready');
        }
      } catch (error) {
        if (active && !hasLoaded.current) setStatus('error');
        else if (active) console.error('Could not reload statistics', error);
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]));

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
    { label: 'Total Spending', value: `${total.toFixed(2)} KM` },
    { label: 'Number of Expenses', value: String(expenses.length) },
    { label: 'Average Expense', value: `${average.toFixed(2)} KM` },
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

        {status === 'loading' ? (
          <View style={styles.state}>
            <ActivityIndicator color={theme.primary} />
            <Text style={[styles.subtitle, { color: theme.muted }]}>Loading spending data...</Text>
          </View>
        ) : status === 'error' ? (
          <View style={styles.state}>
            <Text style={[styles.subtitle, { color: theme.text }]}>Could not load spending data.</Text>
            <Pressable accessibilityRole="button" onPress={() => { setStatus('loading'); setAttempt((value) => value + 1); }}
              style={({ pressed }) => [styles.button, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
              <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Retry</Text>
            </Pressable>
          </View>
        ) : expenses.length === 0 ? (
          <View style={styles.state}>
            <Text style={[styles.subtitle, { color: theme.muted }]}>No spending data yet.</Text>
          </View>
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
                        <Text style={[styles.categoryAmount, { color: theme.text }]}>{amount.toFixed(2)} KM · {percentage.toFixed(1)}%</Text>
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
                  <Text style={[styles.value, { color: theme.text }]}>{highestExpense.amount.toFixed(2)} KM</Text>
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
