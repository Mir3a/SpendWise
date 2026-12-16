import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ExpenseCategory } from '@/types';

const descriptions: Record<ExpenseCategory, string> = {
  Groceries: 'Supermarket purchases and household essentials.',
  Food: 'Restaurants, cafés, takeaway and prepared meals.',
  Transport: 'Fuel, parking, taxis and public transportation.',
  Shopping: 'Clothing, electronics and personal purchases.',
  Bills: 'Electricity, internet, water and other utilities.',
  Entertainment: 'Cinema, games, subscriptions and leisure activities.',
  Other: 'Expenses that do not belong to another category.',
};

export default function CategoryInfoScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  function closeSheet() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.lg + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <View style={styles.header}>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Expense Categories</Text>
            <Text style={[styles.subtitle, { color: theme.muted }]}>Learn how to organize your spending.</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close category information" onPress={closeSheet}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <Text style={[styles.closeText, { color: theme.primary }]}>Close</Text>
          </Pressable>
        </View>
        {Object.entries(descriptions).map(([category, description]) => (
          <View key={category} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.category, { color: theme.text }]}>{category}</Text>
            <Text style={[styles.description, { color: theme.muted }]}>{description}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md, paddingTop: Spacing.lg },
  body: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.sm },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  heading: { flex: 1, gap: Spacing.xs },
  title: { fontSize: FontSize.title, fontWeight: '700' },
  subtitle: { fontSize: FontSize.body },
  close: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: FontSize.body, fontWeight: '600' },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.xs },
  category: { fontSize: FontSize.body, fontWeight: '700' },
  description: { fontSize: FontSize.small, lineHeight: 20 },
  pressed: { opacity: 0.6 },
});
