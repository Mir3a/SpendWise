import { Stack, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FormField from '@/components/FormField';
import FilterChip from '@/components/FilterChip';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { saveExpense } from '@/data/api';
import { useTheme } from '@/hooks/use-theme';
import { expenseCategories, parseExpenseAmount, validateExpense } from '@/utils/validateExpense';
import type { ExpenseFormValues } from '@/utils/validateExpense';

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
  const headerHeight = useHeaderHeight();
  const [form, setForm] = useState<ExpenseFormValues>(() => ({
    name: '', category: '', date: localDate(), description: '', addDescription: false, amount: '',
  }));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const savingRef = useRef(false);
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const errors = validateExpense(form, localDate());
  const nameRef = useRef<TextInputInstance>(null);
  const dateRef = useRef<TextInputInstance>(null);
  const descriptionRef = useRef<TextInputInstance>(null);
  const amountRef = useRef<TextInputInstance>(null);

  function setField<Key extends keyof ExpenseFormValues>(key: Key, value: ExpenseFormValues[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    setSubmitted(true);
    const amount = parseExpenseAmount(form.amount);
    if (savingRef.current || Object.keys(errors).length > 0 || amount === undefined || !form.category) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');
    try {
      await saveExpense({
        name: form.name.trim(),
        amount,
        category: form.category,
        date: form.date.trim(),
        photoUrl: `https://picsum.photos/seed/${form.category.toLowerCase()}/600/400`,
        ...(form.addDescription ? { description: form.description.trim() } : {}),
      });
      if (mountedRef.current) closeModal();
    } catch {
      if (mountedRef.current) setSaveError('Could not save expense. Please try again.');
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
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
              disabled={saving}
              accessibilityRole="button"
              accessibilityState={{ disabled: saving }}
              accessibilityLabel="Cancel adding expense"
              style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}
            >
              <Text style={[styles.cancelText, { color: theme.primary }]}>Cancel</Text>
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        style={[styles.screen, { backgroundColor: theme.background }]}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
      >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Spacing.lg + insets.bottom }]}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>Add Expense</Text>
          <FormField label="Expense Name" ref={nameRef} value={form.name} error={submitted ? errors.name : undefined}
            onChangeText={(value) => setField('name', value)} placeholder="Enter expense name"
            keyboardType="default" autoCapitalize="sentences" returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => dateRef.current?.focus()} />
          <View style={styles.categorySection}>
            <Text style={[styles.label, { color: theme.text }]}>Category</Text>
            <View style={styles.chips}>
              {expenseCategories.map((category) => (
                <FilterChip key={category} label={category} selected={form.category === category}
                  onPress={() => setField('category', category)} />
              ))}
            </View>
            {submitted && errors.category ? (
              <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>{errors.category}</Text>
            ) : null}
          </View>
          <FormField label="Date" ref={dateRef} value={form.date} error={submitted ? errors.date : undefined}
            onChangeText={(value) => setField('date', value)} placeholder="YYYY-MM-DD"
            keyboardType="default" autoCapitalize="none" autoCorrect={false} returnKeyType="next"
            submitBehavior="submit" onSubmitEditing={() => {
              if (form.addDescription) descriptionRef.current?.focus();
              else amountRef.current?.focus();
            }} />
          <View style={styles.switchRow}>
            <Text style={[styles.label, { color: theme.text }]}>Add Description</Text>
            <Switch value={form.addDescription} onValueChange={(value) => setField('addDescription', value)}
              accessibilityLabel="Add description" trackColor={{ false: theme.border, true: theme.primary }} />
          </View>
          {form.addDescription ? (
            <FormField label="Description" ref={descriptionRef} value={form.description} error={submitted ? errors.description : undefined}
              onChangeText={(value) => setField('description', value)} placeholder="Add a description"
              multiline keyboardType="default" autoCapitalize="sentences" returnKeyType="next"
              submitBehavior="submit" onSubmitEditing={() => amountRef.current?.focus()} />
          ) : null}
          <FormField label="Amount (KM)" ref={amountRef} value={form.amount} error={submitted ? errors.amount : undefined}
            onChangeText={(value) => setField('amount', value)} placeholder="0.00"
            keyboardType="decimal-pad" autoCapitalize="none" autoCorrect={false} returnKeyType="done" />
          <Pressable
            onPress={handleSave}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={saving ? 'Saving expense' : 'Save expense'}
            accessibilityState={{ disabled: saving, busy: saving }}
            style={({ pressed }) => [styles.done, { backgroundColor: theme.primary }, pressed && styles.pressed]}
          >
            {saving ? <ActivityIndicator color={theme.onPrimary} /> : (
              <Text style={[styles.doneText, { color: theme.onPrimary }]}>Save Expense</Text>
            )}
          </Pressable>
          {saveError ? <Text accessibilityRole="alert" style={[styles.error, { color: theme.danger }]}>{saveError}</Text> : null}
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: Spacing.lg },
  content: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: Spacing.md },
  categorySection: { gap: Spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  label: { fontSize: FontSize.body, fontWeight: '600' },
  error: { fontSize: FontSize.small },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  title: { fontSize: FontSize.hero, fontWeight: '700', textAlign: 'center' },
  done: { minHeight: 44, minWidth: 120, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.lg },
  doneText: { fontSize: FontSize.body, fontWeight: '600' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: Spacing.sm },
  cancelText: { fontSize: FontSize.body },
  pressed: { opacity: 0.6 },
});
