import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { colors, spacing, typography } from '@/theme/tokens';

export interface ChartPoint {
  label: string;
  value: number;
}

interface TrendLineChartProps {
  data: ChartPoint[];
  height?: number;
  accentColor?: string;
  unit?: string;
}

export function TrendLineChart({
  data,
  height = 148,
  accentColor = colors.goldBright,
  unit = '',
}: TrendLineChartProps) {
  if (data.length === 0) {
    return null;
  }

  const width = 310;
  const padX = 16;
  const padY = 18;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || 1;

  const coords = data.map((d, idx) => {
    const x = data.length === 1 ? width / 2 : padX + (idx / (data.length - 1)) * plotW;
    const y = padY + plotH - ((d.value - minVal) / span) * plotH;
    return { x, y, ...d };
  });

  const linePath = coords
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <View style={styles.wrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <SvgGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={accentColor} stopOpacity="0.32" />
            <Stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
          </SvgGradient>
        </Defs>
        {[0, 0.5, 1].map((frac) => {
          const y = padY + frac * plotH;
          return (
            <Line
              key={frac}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray="4 4"
            />
          );
        })}
        {areaPath ? <Path d={areaPath} fill="url(#areaGrad)" /> : null}
        {coords.length > 1 ? (
          <Path d={linePath} stroke={accentColor} strokeWidth={2.5} fill="none" />
        ) : null}
        {coords.map((p, idx) => (
          <Circle key={idx} cx={p.x} cy={p.y} r={4} fill={accentColor} stroke={colors.bgDeep} strokeWidth={1.5} />
        ))}
      </Svg>
      <View style={styles.footer}>
        <Text style={styles.caption}>
          الأدنى: {minVal.toFixed(1)}
          {unit}
        </Text>
        <Text style={styles.caption}>
          الأعلى: {maxVal.toFixed(1)}
          {unit}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  footer: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  caption: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
  },
});
