import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AddExpenseScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  function closeModal() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Add Expense',
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={closeModal}
              accessibilityRole="button"
              accessibilityLabel="Cancel adding expense"
              style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
            >
              <Text style={[styles.cancelText, { color: theme.primary }]}>Cancel</Text>
            </Pressable>
          ),
        }}
      />
      <View style={[styles.screen, { backgroundColor: theme.background, paddingBottom: Spacing.lg + insets.bottom }]}>
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>Add Expense</Text>
          <Text style={[styles.message, { color: theme.muted }]}>
            Add your expenses here. The expense form will be implemented in Week 9.
          </Text>
          <Pressable
            onPress={closeModal}
            accessibilityRole="button"
            style={({ pressed }) => [styles.done, { backgroundColor: theme.primary }, pressed && styles.pressed]}
          >
            <Text style={[styles.doneText, { color: theme.onPrimary }]}>Done</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: Spacing.lg, justifyContent: 'center', alignItems: 'center' },
  content: { width: '100%', maxWidth: 480, alignItems: 'center', gap: Spacing.md },
  title: { fontSize: FontSize.hero, fontWeight: '700', textAlign: 'center' },
  message: { fontSize: FontSize.body, textAlign: 'center', lineHeight: 24 },
  done: { minHeight: 44, minWidth: 120, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.lg },
  doneText: { fontSize: FontSize.body, fontWeight: '600' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: Spacing.sm },
  cancelText: { fontSize: FontSize.body },
  pressed: { opacity: 0.6 },
});
