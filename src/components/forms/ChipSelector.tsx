import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipSelectorProps<T extends string> {
  label?: string;
  options: ChipOption<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  wrap?: boolean;
}

export function ChipSelector<T extends string>({
  label,
  options,
  value,
  onChange,
  wrap = true,
}: ChipSelectorProps<T>) {
  const chips = options.map((opt) => {
    const active = opt.value === value;
    return (
      <TouchableOpacity
        key={opt.value}
        activeOpacity={0.8}
        onPress={() => onChange(opt.value)}
        style={[styles.chip, active && styles.chipActive]}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
      </TouchableOpacity>
    );
  });

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {wrap ? (
        <View style={styles.wrapRow}>{chips}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollRow}
        >
          {chips}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 13,
    textAlign: 'right',
  },
  wrapRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scrollRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceGlass,
    minHeight: 38,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.goldMuted,
    borderColor: colors.goldBright,
  },
  chipText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
  },
  chipTextActive: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
  },
});
