import { Stack, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FormField from '@/components/FormField';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ExpenseForm = {
  name: string;
  category: string;
  date: string;
  description: string;
  amount: string;
};

function localDate(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

export default function AddExpenseScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [form, setForm] = useState<ExpenseForm>(() => ({
    name: '', category: '', date: localDate(), description: '', amount: '',
  }));
  const nameRef = useRef<TextInputInstance>(null);
  const categoryRef = useRef<TextInputInstance>(null);
  const dateRef = useRef<TextInputInstance>(null);
  const descriptionRef = useRef<TextInputInstance>(null);
  const amountRef = useRef<TextInputInstance>(null);

  function setField<Key extends keyof ExpenseForm>(key: Key, value: ExpenseForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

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
      <ScrollView
        style={[styles.screen, { backgroundColor: theme.background }]}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Spacing.lg + insets.bottom }]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>Add Expense</Text>
          <FormField label="Expense Name" ref={nameRef} value={form.name}
            onChangeText={(value) => setField('name', value)} placeholder="Enter expense name"
            keyboardType="default" autoCapitalize="sentences" returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => categoryRef.current?.focus()} />
          <FormField label="Category" ref={categoryRef} value={form.category}
            onChangeText={(value) => setField('category', value)} placeholder="Enter category"
            keyboardType="default" autoCapitalize="words" autoCorrect={false} returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => dateRef.current?.focus()} />
          <FormField label="Date" ref={dateRef} value={form.date}
            onChangeText={(value) => setField('date', value)} placeholder="YYYY-MM-DD"
            keyboardType="default" autoCapitalize="none" autoCorrect={false} returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => descriptionRef.current?.focus()} />
          <FormField label="Description" ref={descriptionRef} value={form.description}
            onChangeText={(value) => setField('description', value)} placeholder="Add a description"
            multiline keyboardType="default" autoCapitalize="sentences" returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => amountRef.current?.focus()} />
          <FormField label="Amount (KM)" ref={amountRef} value={form.amount}
            onChangeText={(value) => setField('amount', value)} placeholder="0.00"
            keyboardType="decimal-pad" autoCapitalize="none" autoCorrect={false} returnKeyType="done" />
          <Pressable
            onPress={() => console.log('Expense form', form)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.done, { backgroundColor: theme.primary }, pressed && styles.pressed]}
          >
            <Text style={[styles.doneText, { color: theme.onPrimary }]}>Save</Text>
          </Pressable>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { padding: Spacing.lg },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', gap: Spacing.md },
  title: { fontSize: FontSize.hero, fontWeight: '700', textAlign: 'center' },
  done: { minHeight: 44, minWidth: 120, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.lg },
  doneText: { fontSize: FontSize.body, fontWeight: '600' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: Spacing.sm },
  cancelText: { fontSize: FontSize.body },
  pressed: { opacity: 0.6 },
});
