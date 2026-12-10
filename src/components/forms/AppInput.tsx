import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helper?: string;
  ltr?: boolean;
}

export function AppInput({ label, error, helper, ltr = false, style, ...rest }: AppInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          ltr && styles.ltrInput,
          error ? styles.errorBorder : null,
          rest.multiline && styles.multiline,
          style,
        ]}
        {...rest}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {!error && helper ? <Text style={styles.helperText}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 13,
    textAlign: 'right',
  },
  input: {
    minHeight: 46,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 14,
    textAlign: 'right',
  },
  ltrInput: {
    textAlign: 'left',
    fontFamily: typography.fontLatinRegular,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  errorBorder: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  helperText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
    textAlign: 'right',
  },
});
