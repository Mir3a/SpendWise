import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { expenses } from '@/data/expenses';
import { useTheme } from '@/hooks/use-theme';

export default function StatisticsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const average = expenses.length ? total / expenses.length : 0;
  const statistics = [
    { label: 'Number of expenses', value: String(expenses.length) },
    { label: 'Total spending', value: `${total.toFixed(2)} KM` },
    { label: 'Average expense', value: `${average.toFixed(2)} KM` },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.md + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <Text style={[styles.subtitle, { color: theme.muted }]}>Your spending at a glance</Text>
        {statistics.map(({ label, value }) => (
          <View key={label} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
            <Text style={[styles.value, { color: theme.text }]} selectable>{value}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md },
  body: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.md },
  subtitle: { fontSize: FontSize.body },
  card: { borderRadius: Radius.md, borderCurve: 'continuous', borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md, gap: Spacing.xs },
  label: { fontSize: FontSize.small },
  value: { fontSize: FontSize.title, fontWeight: '700' },
});
