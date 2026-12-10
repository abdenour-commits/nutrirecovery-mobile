import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '@/theme/tokens';

export function SplashView() {
  const scale = useRef(new Animated.Value(0.82)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  return (
    <LinearGradient
      colors={['#2A0C16', '#22141A', '#1B1015']}
      locations={[0, 0.5, 1]}
      style={styles.container}
    >
      <Animated.View style={[styles.center, { opacity, transform: [{ scale }] }]}>
        <LinearGradient
          colors={[colors.goldBright, colors.gold]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logoBox}
        >
          <Text style={styles.logoLetter}>N</Text>
        </LinearGradient>
        <Text style={styles.title}>NutriRecovery Performance</Text>
        <Text style={styles.subtitle}>استشفاء عضلي • تغذية رياضية • مختبر أداء</Text>
        <View style={styles.pill}>
          <Text style={styles.pillText}>منصة لاعبي كرة القدم</Text>
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  logoBox: {
    width: 92,
    height: 92,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.goldBright,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: spacing.sm,
  },
  logoLetter: {
    color: colors.bgDeep,
    fontFamily: typography.fontLatinBold,
    fontSize: 48,
    fontWeight: '800',
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontLatinBold,
    fontSize: 22,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 14,
    textAlign: 'center',
  },
  pill: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderPink,
    backgroundColor: colors.surfaceGlass,
  },
  pillText: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
  },
});
