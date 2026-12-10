import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';
import { colors, typography } from '@/theme/tokens';
import { ReadinessStatus } from '@/types/api';
import { READINESS_STATUS_META } from '@/utils/arabicLabels';

interface ReadinessRingProps {
  score?: number | null;
  status?: ReadinessStatus | null;
  size?: number;
  label?: string;
}

export function ReadinessRing({
  score,
  status,
  size = 132,
  label = 'مؤشر الجاهزية',
}: ReadinessRingProps) {
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = typeof score === 'number' ? Math.max(0, Math.min(100, score)) : 0;
  const strokeDashoffset = circumference - (circumference * clamped) / 100;
  const statusMeta = status ? READINESS_STATUS_META[status] : null;
  const ringColor = statusMeta?.color ?? colors.goldBright;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors.goldBright} />
            <Stop offset="100%" stopColor={ringColor} />
          </SvgGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {typeof score === 'number' ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#readinessGrad)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="none"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        ) : null}
      </Svg>
      <View style={styles.centerOverlay}>
        <Text style={styles.scoreText}>
          {typeof score === 'number' ? `${Math.round(score)}%` : '—'}
        </Text>
        <Text style={styles.labelText}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    color: colors.textPrimary,
    fontFamily: typography.fontLatinBold,
    fontSize: 26,
  },
  labelText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicMedium,
    fontSize: 10,
    marginTop: 2,
  },
});
