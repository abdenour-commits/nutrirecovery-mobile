import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, Inbox } from 'lucide-react-native';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { GlassCard } from './GlassCard';
import { PrimaryButton } from './PrimaryButton';

export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  const pulse = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.75, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.35, duration: 700, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <View style={styles.skeletonWrap}>
      {Array.from({ length: count }).map((_, idx) => (
        <Animated.View
          key={idx}
          style={[styles.skeletonCard, { opacity: pulse, height: idx === 0 ? 140 : 88 }]}
        />
      ))}
    </View>
  );
}

export function EmptyStateView({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <GlassCard style={styles.stateCard}>
      <View style={styles.iconCircle}>
        <Inbox size={26} color={colors.goldBright} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateMsg}>{message}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} compact style={styles.actionBtn} />
      ) : null}
    </GlassCard>
  );
}

export function ErrorStateView({
  title = 'تعذر تحميل البيانات',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <GlassCard style={styles.stateCard}>
      <View style={[styles.iconCircle, styles.errorCircle]}>
        <AlertTriangle size={26} color={colors.danger} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.stateMsg}>{message}</Text>
      {onRetry ? (
        <PrimaryButton
          title="إعادة المحاولة"
          onPress={onRetry}
          variant="outline"
          compact
          style={styles.actionBtn}
        />
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  skeletonWrap: {
    gap: spacing.md,
  },
  skeletonCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  stateCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  errorCircle: {
    backgroundColor: colors.dangerBg,
  },
  stateTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 16,
    textAlign: 'center',
  },
  stateMsg: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionBtn: {
    marginTop: spacing.sm,
    minWidth: 150,
  },
});
