import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';

interface ScaleSelectorProps {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  invertColor?: boolean;
}

export function ScaleSelector({
  label,
  hint,
  value,
  min = 1,
  max = 10,
  onChange,
  invertColor = false,
}: ScaleSelectorProps) {
  const items = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.valueBadge}>{value}/{max}</Text>
        <View style={styles.labelWrap}>
          <Text style={styles.label}>{label}</Text>
          {hint ? <Text style={styles.hint}>{hint}</Text> : null}
        </View>
      </View>
      <View style={styles.grid}>
        {items.map((num) => {
          const active = num === value;
          const ratio = (num - min) / Math.max(1, max - min);
          const tone = invertColor ? 1 - ratio : ratio;
          const activeColor =
            tone >= 0.7 ? colors.success : tone >= 0.4 ? colors.goldBright : colors.danger;
          return (
            <TouchableOpacity
              key={num}
              onPress={() => onChange(num)}
              style={[
                styles.pill,
                active && { backgroundColor: `${activeColor}26`, borderColor: activeColor },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, active && { color: activeColor, fontWeight: '700' }]}>
                {num}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  labelWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  label: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 13,
    textAlign: 'right',
  },
  hint: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
    textAlign: 'right',
  },
  valueBadge: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinBold,
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'space-between',
  },
  pill: {
    flex: 1,
    minHeight: 38,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    color: colors.textSecondary,
    fontFamily: typography.fontLatinSemiBold,
    fontSize: 13,
  },
});
