import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { retryExpenseHydration, useExpenseHydrationError } from '@/store/useExpensesStore';
import { retrySettingsHydration, useSettingsHydrationError } from '@/store/useSettingsStore';

export default function ExpenseHydrationState() {
  const theme = useTheme();
  const failed = useExpenseHydrationError((state) => state.failed);
  const settingsFailed = useSettingsHydrationError((state) => state.failed);
  const hasFailure = failed || settingsFailed;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]} accessibilityState={{ busy: !hasFailure }}>
      {hasFailure ? (
        <>
          <Text accessibilityRole="alert" style={[styles.message, { color: theme.text }]}>
            Could not read saved data. Please try again.
          </Text>
          <Pressable accessibilityRole="button" onPress={() => {
            if (failed) retryExpenseHydration();
            if (settingsFailed) retrySettingsHydration();
          }}
            style={({ pressed }) => [styles.button, { backgroundColor: theme.primary }, pressed && styles.pressed]}>
            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Try Again</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator size="large" color={theme.primary} accessibilityLabel="Loading saved data" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, padding: Spacing.lg },
  message: { fontSize: FontSize.body, textAlign: 'center' },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  buttonText: { fontSize: FontSize.body, fontWeight: '600' },
  pressed: { opacity: 0.6 },
});
