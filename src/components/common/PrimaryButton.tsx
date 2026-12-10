import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, spacing, typography } from '@/theme/tokens';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'gold' | 'secondary' | 'outline' | 'danger';
  icon?: React.ReactNode;
  style?: ViewStyle;
  compact?: boolean;
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'gold',
  icon,
  style,
  compact = false,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  if (variant === 'gold') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        disabled={isDisabled}
        style={[styles.base, compact && styles.compact, isDisabled && styles.disabled, style]}
        accessibilityRole="button"
      >
        <LinearGradient
          colors={[colors.goldBright, colors.gold]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradientFill, compact && styles.compact]}
        >
          {loading ? (
            <ActivityIndicator color={colors.bgDeep} size="small" />
          ) : (
            <View style={styles.row}>
              {icon}
              <Text style={[styles.goldText, compact && styles.compactText]}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.base,
        styles.nonGradientFill,
        compact && styles.compact,
        variant === 'secondary' && styles.secondary,
        variant === 'outline' && styles.outline,
        variant === 'danger' && styles.danger,
        isDisabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={colors.textPrimary} size="small" />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text
            style={[
              styles.lightText,
              variant === 'danger' && styles.dangerText,
              compact && styles.compactText,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  compact: {
    minHeight: 38,
    borderRadius: radii.sm,
  },
  gradientFill: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nonGradientFill: {
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  secondary: {
    backgroundColor: colors.surfaceGlassStrong,
    borderColor: colors.borderSubtle,
  },
  outline: {
    backgroundColor: 'transparent',
    borderColor: colors.goldBorder,
  },
  danger: {
    backgroundColor: colors.dangerBg,
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  disabled: {
    opacity: 0.5,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  goldText: {
    color: colors.bgDeep,
    fontFamily: typography.fontArabicBold,
    fontSize: 15,
  },
  lightText: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 14,
  },
  dangerText: {
    color: colors.danger,
  },
  compactText: {
    fontSize: 13,
  },
});
