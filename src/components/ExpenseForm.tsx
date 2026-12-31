import { Stack, usePreventRemove } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FormField from '@/components/FormField';
import FilterChip from '@/components/FilterChip';
import ReceiptPhotoPicker from '@/components/ReceiptPhotoPicker';
import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useSettings } from '@/context/SettingsContext';
import { useTheme } from '@/hooks/use-theme';
import { formatCurrency } from '@/utils/currency';
import { localDate } from '@/utils/expenseForm';
import { expenseCategories, parseExpenseAmount, validateExpense } from '@/utils/validateExpense';
import type { ExpenseFormValues } from '@/utils/validateExpense';

type ExpenseFormProps = {
  initialValues: ExpenseFormValues;
  submitLabel: string;
  title: string;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  onCancel: () => void;
  onSuccess: () => void;
};

export default function ExpenseForm({ initialValues, submitLabel, title, onSubmit, onCancel, onSuccess }: ExpenseFormProps) {
  const theme = useTheme();
  const { currency } = useSettings();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const [form, setForm] = useState<ExpenseFormValues>(() => ({ ...initialValues }));
  const [initialSnapshot] = useState<ExpenseFormValues>(() => ({ ...initialValues }));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [allowExit, setAllowExit] = useState(false);
  const [saveError, setSaveError] = useState('');
  const savingRef = useRef(false);
  const dialogOpenRef = useRef(false);
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);
  const errors = validateExpense(form, localDate());
  const parsedAmount = parseExpenseAmount(form.amount);
  const nameRef = useRef<TextInputInstance>(null);
  const dateRef = useRef<TextInputInstance>(null);
  const descriptionRef = useRef<TextInputInstance>(null);
  const amountRef = useRef<TextInputInstance>(null);
  const isDirty = form.name !== initialSnapshot.name || form.amount !== initialSnapshot.amount ||
    form.category !== initialSnapshot.category || form.date !== initialSnapshot.date ||
    form.description !== initialSnapshot.description || form.addDescription !== initialSnapshot.addDescription;
  const disablePrevention = usePreventRemove(!allowExit && (isDirty || saving), ({ repeat }) => {
    if (savingRef.current || dialogOpenRef.current) return;
    const discard = () => {
      dialogOpenRef.current = false;
      setAllowExit(true);
      repeat();
    };
    const message = 'You have unsaved changes. Are you sure you want to discard them?';
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Discard changes?\n\n${message}`)) discard();
      return;
    }
    dialogOpenRef.current = true;
    Alert.alert('Discard changes?', message, [
      { text: 'Keep editing', style: 'cancel', onPress: () => { dialogOpenRef.current = false; } },
      { text: 'Discard', style: 'destructive', onPress: discard },
    ], { cancelable: true, onDismiss: () => { dialogOpenRef.current = false; } });
  });

  function setField<Key extends keyof ExpenseFormValues>(key: Key, value: ExpenseFormValues[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave() {
    setSubmitted(true);
    if (savingRef.current || Object.keys(errors).length > 0) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');
    try {
      await onSubmit(form);
      if (mountedRef.current) {
        setAllowExit(true);
        disablePrevention();
        onSuccess();
      }
    } catch {
      if (mountedRef.current) setSaveError('Could not save expense. Please try again.');
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title,
          headerBackVisible: false,
          headerLeft: () => (
            <Pressable
              onPress={onCancel}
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
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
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
          {currency === 'EUR' && parsedAmount !== undefined && parsedAmount > 0 ? (
            <Text style={[styles.helper, { color: theme.muted }]}>Approximately {formatCurrency(parsedAmount, 'EUR')}</Text>
          ) : null}
          <ReceiptPhotoPicker />
          <Pressable
            onPress={handleSave}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={saving ? 'Saving expense' : submitLabel}
            accessibilityState={{ disabled: saving, busy: saving }}
            style={({ pressed }) => [styles.done, { backgroundColor: theme.primary }, pressed && styles.pressed]}
          >
            {saving ? <ActivityIndicator color={theme.onPrimary} /> : (
              <Text style={[styles.doneText, { color: theme.onPrimary }]}>{submitLabel}</Text>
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
  helper: { fontSize: FontSize.small },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  title: { fontSize: FontSize.hero, fontWeight: '700', textAlign: 'center' },
  done: { minHeight: 44, minWidth: 120, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.lg },
  doneText: { fontSize: FontSize.body, fontWeight: '600' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: Spacing.sm },
  cancelText: { fontSize: FontSize.body },
  pressed: { opacity: 0.6 },
});
