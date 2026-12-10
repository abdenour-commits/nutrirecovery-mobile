import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AlertTriangle, Clock, Droplets, Edit3, Moon, Utensils } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { PROTOCOL_CATEGORY_LABELS } from '@/utils/arabicLabels';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export function ProtocolDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'ProtocolDetail'>>();
  const profile = useAuthStore((s) => s.profile);
  const { protocol } = route.params;

  const canManage =
    profile?.role === 'coach' || profile?.role === 'specialist' || profile?.role === 'admin';

  return (
    <AppScreen>
      <GlassCard variant="hero" style={styles.heroCard}>
        <View style={styles.rowBetween}>
          <View style={styles.durationPill}>
            <Clock size={14} color={colors.goldBright} />
            <Text style={styles.durationText}>{protocol.duration_minutes} دقيقة</Text>
          </View>
          <StatusBadge label={PROTOCOL_CATEGORY_LABELS[protocol.category]} />
        </View>
        <Text style={styles.title}>{protocol.title_ar || protocol.title}</Text>
        <Text style={styles.desc}>{protocol.description}</Text>

        {protocol.modalities.length > 0 ? (
          <View style={styles.tagsWrap}>
            {protocol.modalities.map((mod, idx) => (
              <View key={idx} style={styles.tag}>
                <Text style={styles.tagText}>{mod}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </GlassCard>

      {canManage ? (
        <PrimaryButton
          title="تعديل البروتوكول (مدرب / أخصائي)"
          variant="outline"
          onPress={() => navigation.navigate('ProtocolForm', { protocol })}
          icon={<Edit3 size={15} color={colors.goldBright} />}
        />
      ) : null}

      <SectionHeader title="خطوات التنفيذ" />
      <GlassCard style={styles.listCard}>
        {protocol.steps.map((step, idx) => (
          <View key={idx} style={styles.stepRow}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{idx + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </GlassCard>

      {protocol.hydration_advice || protocol.nutrition_advice || protocol.sleep_advice ? (
        <>
          <SectionHeader title="توصيات التكامل" />
          <GlassCard style={styles.listCard}>
            {protocol.hydration_advice ? (
              <View style={styles.adviceRow}>
                <Droplets size={18} color={colors.info} />
                <View style={styles.adviceBody}>
                  <Text style={styles.adviceTitle}>الترطيب</Text>
                  <Text style={styles.adviceText}>{protocol.hydration_advice}</Text>
                </View>
              </View>
            ) : null}
            {protocol.nutrition_advice ? (
              <View style={styles.adviceRow}>
                <Utensils size={18} color={colors.goldBright} />
                <View style={styles.adviceBody}>
                  <Text style={styles.adviceTitle}>التغذية</Text>
                  <Text style={styles.adviceText}>{protocol.nutrition_advice}</Text>
                </View>
              </View>
            ) : null}
            {protocol.sleep_advice ? (
              <View style={styles.adviceRow}>
                <Moon size={18} color={colors.success} />
                <View style={styles.adviceBody}>
                  <Text style={styles.adviceTitle}>النوم</Text>
                  <Text style={styles.adviceText}>{protocol.sleep_advice}</Text>
                </View>
              </View>
            ) : null}
          </GlassCard>
        </>
      ) : null}

      {protocol.contraindications.length > 0 ? (
        <>
          <SectionHeader title="موانع الاستخدام والتحذيرات" />
          <GlassCard style={styles.warnCard}>
            {protocol.contraindications.map((item, i) => (
              <View key={i} style={styles.warnRow}>
                <AlertTriangle size={16} color={colors.danger} />
                <Text style={styles.warnText}>{item}</Text>
              </View>
            ))}
          </GlassCard>
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  durationPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 13,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicExtraBold,
    fontSize: 19,
    textAlign: 'right',
  },
  desc: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'right',
  },
  tagsWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceGlassStrong,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  tagText: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicMedium,
    fontSize: 11,
  },
  listCard: {
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.goldMuted,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinBold,
    fontSize: 12,
  },
  stepText: {
    flex: 1,
    color: colors.textPrimary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
  },
  adviceRow: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  adviceBody: {
    flex: 1,
    alignItems: 'flex-end',
  },
  adviceTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 13,
  },
  adviceText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'right',
  },
  warnCard: {
    gap: spacing.sm,
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  warnRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  warnText: {
    flex: 1,
    color: '#FCA5A5',
    fontFamily: typography.fontArabicMedium,
    fontSize: 13,
    textAlign: 'right',
  },
});
