import { SymbolView } from 'expo-symbols';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { resetExpenses, useExpensesStore } from '@/store/useExpensesStore';

const technologies = [
  'React Native',
  'Expo',
  'TypeScript',
  'Expo Router',
  'Supabase (planned integration)',
];

export default function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const hydrated = useExpensesStore((state) => state.hydrated);
  const [resetting, setResetting] = useState(false);
  const resetInProgress = useRef(false);

  function showMessage(title: string, message: string) {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  }

  async function performReset() {
    setResetting(true);
    try {
      await resetExpenses();
      showMessage('Data reset', 'The original sample expenses have been restored.');
    } catch (error) {
      console.error('Could not reset expense data', error);
      showMessage('Reset failed', 'Could not reset expense data. Please try again.');
    } finally {
      resetInProgress.current = false;
      setResetting(false);
    }
  }

  function confirmReset() {
    if (resetInProgress.current || !hydrated) return;
    resetInProgress.current = true;
    const title = 'Reset expense data?';
    const message = 'All your saved expenses will be replaced with the original sample expenses. This action cannot be undone.';

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
        void performReset();
      } else {
        resetInProgress.current = false;
      }
      return;
    }
    let resetStarted = false;
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => { resetInProgress.current = false; } },
      { text: 'Reset', style: 'destructive', onPress: () => { resetStarted = true; void performReset(); } },
    ], { cancelable: true, onDismiss: () => { if (!resetStarted) resetInProgress.current = false; } });
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Spacing.xl + insets.bottom }]}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.body}>
        <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
          About SpendWise
        </Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.description, { color: theme.text }]}>
            SpendWise is a cross-platform personal finance application that helps users record
            expenses, organize transactions into categories, and monitor their spending habits.
          </Text>
          <Text style={[styles.description, { color: theme.muted }]}>
            The application is being developed using React Native, Expo, TypeScript, and Expo Router
            as part of a Cross-Platform Development university project.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
            Technologies
          </Text>
          {technologies.map(technology => (
            <Text key={technology} style={[styles.technology, { color: theme.muted }]}>
              {technology}
            </Text>
          ))}
        </View>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]} accessibilityRole="header">
            Data Management
          </Text>
          <Text style={[styles.description, { color: theme.muted }]}>
            Restore the original sample expenses and remove all changes saved on this device.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset expense data"
            accessibilityHint="Asks for confirmation before restoring the original sample expenses."
            accessibilityState={{ disabled: resetting || !hydrated, busy: resetting }}
            disabled={resetting || !hydrated}
            onPress={confirmReset}
            style={({ pressed }) => [styles.resetButton, { borderColor: theme.danger }, (pressed || !hydrated) && styles.pressed]}
          >
            {resetting ? <ActivityIndicator color={theme.danger} /> : (
              <>
                <SymbolView name={{ ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' }}
                  size={FontSize.title} tintColor={theme.danger} accessible={false} />
                <Text style={[styles.resetText, { color: theme.danger }]}>Reset Expense Data</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.md },
  body: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.md },
  title: { fontSize: FontSize.hero, fontWeight: '700' },
  card: {
    borderRadius: Radius.md,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  description: { fontSize: FontSize.body, lineHeight: 24 },
  sectionTitle: { fontSize: FontSize.title, fontWeight: '700' },
  technology: { fontSize: FontSize.body, lineHeight: 24 },
  resetButton: {
    minHeight: 48, borderWidth: 1, borderRadius: Radius.md, borderCurve: 'continuous',
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: Spacing.sm,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  resetText: { fontSize: FontSize.body, fontWeight: '600', flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
