import type { Ref } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputInstance, TextInputProps } from 'react-native';

import { FontSize, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type FormFieldProps = TextInputProps & {
  label: string;
  error?: string;
  ref?: Ref<TextInputInstance>;
};

export default function FormField({ label, error, ref, style, ...inputProps }: FormFieldProps) {
  const theme = useTheme();
  const hint = [inputProps.accessibilityHint, error].filter(Boolean).join('. ') || undefined;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <TextInput
        {...inputProps}
        ref={ref}
        accessibilityLabel={inputProps.accessibilityLabel ?? label}
        accessibilityHint={hint}
        placeholderTextColor={inputProps.placeholderTextColor ?? theme.muted}
        style={[
          styles.input,
          inputProps.multiline && styles.multiline,
          { backgroundColor: theme.card, color: theme.text, borderColor: theme.border },
          style,
          error ? { borderColor: theme.danger, borderWidth: 1 } : null,
        ]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: theme.danger }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: Spacing.xs },
  label: { fontSize: FontSize.body, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.body,
  },
  multiline: { minHeight: 112, textAlignVertical: 'top' },
  error: { fontSize: FontSize.small },
});
