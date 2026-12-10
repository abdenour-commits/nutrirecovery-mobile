import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, typography } from '@/theme/tokens';

interface BrandMarkProps {
  size?: number;
  showText?: boolean;
}

export function BrandMark({ size = 44, showText = true }: BrandMarkProps) {
  return (
    <View style={styles.row}>
      <LinearGradient
        colors={[colors.goldBright, colors.gold]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.emblem, { width: size, height: size, borderRadius: size * 0.28 }]}
      >
        <Text style={[styles.letter, { fontSize: size * 0.56 }]}>N</Text>
      </LinearGradient>
      {showText ? (
        <View style={styles.textWrap}>
          <Text style={styles.brandTitle}>NutriRecovery</Text>
          <Text style={styles.brandSub}>PERFORMANCE • استشفاء وتغذية</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  emblem: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.goldBright,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  letter: {
    color: colors.bgDeep,
    fontFamily: typography.fontLatinBold,
    fontWeight: '800',
  },
  textWrap: {
    alignItems: 'flex-end',
  },
  brandTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontLatinBold,
    fontSize: 16,
    letterSpacing: 0.3,
  },
  brandSub: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicMedium,
    fontSize: 11,
  },
});
