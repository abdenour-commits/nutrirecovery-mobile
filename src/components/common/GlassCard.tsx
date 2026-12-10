import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, spacing } from '@/theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'hero' | 'gold';
  noPadding?: boolean;
}

export function GlassCard({
  children,
  style,
  variant = 'default',
  noPadding = false,
}: GlassCardProps) {
  if (variant === 'hero') {
    return (
      <LinearGradient
        colors={[colors.gradientHeroStart, colors.gradientHeroMid, colors.gradientHeroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, styles.heroBorder, !noPadding && styles.padded, style]}
      >
        {children}
      </LinearGradient>
    );
  }

  if (variant === 'gold') {
    return (
      <View style={[styles.card, styles.goldCard, !noPadding && styles.padded, style]}>
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.card, styles.defaultCard, !noPadding && styles.padded, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.lg,
  },
  defaultCard: {
    backgroundColor: colors.surfaceGlass,
    borderColor: colors.borderSubtle,
  },
  heroBorder: {
    borderColor: colors.borderPink,
  },
  goldCard: {
    backgroundColor: colors.goldMuted,
    borderColor: colors.goldBorder,
  },
});
