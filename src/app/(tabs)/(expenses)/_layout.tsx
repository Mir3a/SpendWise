import { Link, Stack } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FontSize, Spacing } from '@/constants/theme';
import { useHeaderOptions } from '@/hooks/use-header-options';
import { useTheme } from '@/hooks/use-theme';

export const unstable_settings = { anchor: 'index' };

export default function ExpensesLayout() {
  const theme = useTheme();
  const headerOptions = useHeaderOptions();

  return (
    <Stack screenOptions={headerOptions}>
      <Stack.Screen
        name="index"
        options={{
          title: 'SpendWise',
          headerLeft: () => (
            <Link href="/category-info" asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Expense category information"
                style={({ pressed }) => [styles.aboutButton, pressed && styles.pressed]}
              >
                <View style={[styles.infoIcon, { borderColor: theme.primary }]}>
                  <Text style={[styles.infoText, { color: theme.primary }]}>i</Text>
                </View>
              </Pressable>
            </Link>
          ),
          headerRight: () => (
            <View style={styles.headerActions}>
              <Link href="/about" asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="About SpendWise"
                  style={({ pressed }) => [styles.aboutButton, pressed && styles.pressed]}
                >
                  <Text style={[styles.aboutLabel, { color: theme.primary }]}>About</Text>
                </Pressable>
              </Link>
              <Link href="/add-expense" asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Add expense"
                  style={({ pressed }) => [styles.aboutButton, pressed && styles.pressed]}
                >
                  <Text style={[styles.aboutLabel, { color: theme.primary }]}>Add</Text>
                </Pressable>
              </Link>
            </View>
          ),
        }}
      />
      <Stack.Screen name="expense/[id]" options={{ title: 'Expense Details' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  aboutButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm,
  },
  aboutLabel: { fontSize: FontSize.body },
  infoIcon: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: FontSize.small, fontWeight: '700' },
  pressed: { opacity: 0.6 },
});
