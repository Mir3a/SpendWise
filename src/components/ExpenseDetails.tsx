import { Link } from 'expo-router';
import { ScrollView, Image, Pressable, Text, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';
import { useTheme } from '@/hooks/use-theme';
import { convertFromBam, currencyLabel, formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/format';
import type { Expense } from '@/types';

type ExpenseDetailsProps = {
  expense: Expense;
  relatedExpenses?: Expense[];
  originNote?: string;
  onBack?: () => void;
};

export default function ExpenseDetails({ expense, relatedExpenses = [], originNote, onBack }: ExpenseDetailsProps) {
  const theme = useTheme();
  const { currency } = useSettings();
  const insets = useSafeAreaInsets();
  const description = expense.description?.trim();
  const receiptPhotoUrl = expense.receiptPhotoUrl?.trim();
  const summaries = [
    { label: `Amount (${currencyLabel(currency)})`, value: convertFromBam(expense.amount, currency).toFixed(2) },
    { label: 'Category', value: expense.category },
    { label: 'Date', value: formatDate(expense.date) },
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.md + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <Image
          source={{ uri: expense.photoUrl }}
          style={[styles.image, { backgroundColor: theme.card }]}
          resizeMode="cover"
          accessibilityLabel={'Expense image for ' + expense.name}
        />
        <Text style={[styles.name, { color: theme.text }]} accessibilityRole="header">
          {expense.name}
        </Text>

        <View style={styles.summaryRow}>
          {summaries.map(({ label, value }) => (
            <View
              key={label}
              style={[styles.summaryBox, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.summaryValue, { color: theme.text }]} selectable>{value}</Text>
              <Text style={[styles.summaryLabel, { color: theme.muted }]}>{label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.infoCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
            Description
          </Text>
          <Text style={[styles.description, { color: theme.muted }]} selectable>
            {description || 'No description for this expense.'}
          </Text>
        </View>

        {receiptPhotoUrl ? (
          <View style={[styles.infoCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
              Receipt
            </Text>
            <Image
              source={{ uri: receiptPhotoUrl }}
              style={[styles.receiptImage, { backgroundColor: theme.background }]}
              resizeMode="contain"
              accessibilityLabel={'Receipt for ' + expense.name}
            />
          </View>
        ) : null}

        <View style={styles.idSection}>
          <Text style={[styles.id, { color: theme.muted }]}>Expense ID</Text>
          <Text style={[styles.id, { color: theme.muted }]} selectable>{expense.id}</Text>
        </View>

        {originNote ? (
          <Text style={[styles.originNote, { color: theme.muted }]}>{originNote}</Text>
        ) : null}

        <View style={styles.relatedSection}>
          <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
            Related Expenses
          </Text>
          {relatedExpenses.length === 0 ? (
            <Text style={[styles.originNote, { color: theme.muted }]}>
              No related expenses in this category.
            </Text>
          ) : relatedExpenses.map(relatedExpense => (
            <Link
              key={relatedExpense.id}
              href={{ pathname: '/expense/[id]', params: { id: relatedExpense.id } }}
              push
              asChild
            >
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={
                  relatedExpense.name + ', ' + relatedExpense.category + ', ' +
                  formatCurrency(relatedExpense.amount, currency)
                }
                style={({ pressed }) => [
                  styles.relatedRow,
                  { backgroundColor: theme.card, borderColor: theme.border },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.relatedText}>
                  <Text style={[styles.relatedName, { color: theme.text }]}>{relatedExpense.name}</Text>
                  <Text style={[styles.originNote, { color: theme.muted }]}>{relatedExpense.category}</Text>
                </View>
                <Text style={[styles.relatedAmount, { color: theme.text }]}>
                  {formatCurrency(relatedExpense.amount, currency)}
                </Text>
                <Text style={[styles.chevron, { color: theme.muted }]} accessible={false}>
                  {'\u203a'}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>

        {onBack ? (
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              { backgroundColor: theme.primary },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.backLabel, { color: theme.onPrimary }]}>Back to the list</Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md },
  body: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.lg },
  image: { width: '100%', aspectRatio: 16 / 9, borderRadius: Radius.md, borderCurve: 'continuous' },
  name: { fontSize: FontSize.hero, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
  summaryBox: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
    gap: Spacing.xs,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  summaryValue: { fontSize: FontSize.body, fontWeight: '700', textAlign: 'center', maxWidth: '100%' },
  summaryLabel: { fontSize: FontSize.small, textAlign: 'center', maxWidth: '100%' },
  infoCard: {
    padding: Spacing.md,
    gap: Spacing.sm,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  sectionTitle: { fontSize: FontSize.title, fontWeight: '700' },
  idSection: { gap: Spacing.xs },
  id: { fontSize: FontSize.small },
  originNote: { fontSize: FontSize.small },
  relatedSection: { gap: Spacing.sm },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  relatedText: { flex: 1, minWidth: 0, gap: Spacing.xs },
  relatedName: { fontSize: FontSize.body, fontWeight: '700' },
  relatedAmount: { fontSize: FontSize.body, fontWeight: '600', flexShrink: 1 },
  chevron: { fontSize: FontSize.title },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    padding: Spacing.md,
  },
  backLabel: { fontSize: FontSize.body, fontWeight: '700' },
  pressed: { opacity: 0.6 },
  description: { fontSize: FontSize.body, lineHeight: 24 },
  receiptImage: { width: '100%', aspectRatio: 3 / 4, borderRadius: Radius.md, borderCurve: 'continuous' },
});
