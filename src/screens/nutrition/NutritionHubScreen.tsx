import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Droplets, Edit3, Pill, Plus, Sparkles, Utensils } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PlayerTargetBanner } from '@/components/common/PlayerTargetBanner';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { nutritionService } from '@/api/services/nutritionService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import {
  ATHLETIC_GOAL_LABELS,
  POSITION_LABELS,
  SESSION_INTENSITY_LABELS,
  TRAINING_PHASE_LABELS,
} from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export function NutritionHubScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const canCoachEdit =
    profile?.role === 'coach' || profile?.role === 'specialist' || profile?.role === 'admin';

  const nutProfileQuery = useQuery({
    queryKey: ['nutrition', 'profile', playerId],
    queryFn: () => nutritionService.getProfile(playerId),
    enabled: Boolean(playerId),
  });

  const plansQuery = useQuery({
    queryKey: ['nutrition', 'plans', playerId],
    queryFn: () => nutritionService.listPlayerPlans(playerId),
    enabled: Boolean(playerId),
  });

  const np = nutProfileQuery.data;

  return (
    <AppScreen
      refreshing={nutProfileQuery.isRefetching || plansQuery.isRefetching}
      onRefresh={() => {
        nutProfileQuery.refetch();
        plansQuery.refetch();
      }}
    >
      <PlayerTargetBanner />

      <View style={styles.topRow}>
        <PrimaryButton
          title="المساعد الغذائي للحصة"
          compact
          onPress={() => navigation.navigate('NutritionPlanForm')}
          icon={<Sparkles size={14} color={colors.bgDeep} />}
          style={styles.flexBtn}
        />
        <PrimaryButton
          title="تسجيل السوائل"
          variant="secondary"
          compact
          onPress={() => navigation.navigate('HydrationLog')}
          icon={<Droplets size={14} color={colors.info} />}
          style={styles.flexBtn}
        />
      </View>

      <TouchableOpacity
        style={styles.supplementsBanner}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('SupplementsHub')}
      >
        <View style={styles.supRow}>
          <StatusBadge label="BetterFit" color={colors.bgDeep} bgColor={colors.goldBright} />
          <View style={styles.supTextWrap}>
            <Text style={styles.supTitle}>مركز المكملات الذكي (Supplement Intelligence)</Text>
            <Text style={styles.supSub}>حاسبة الجرعات الذكية، التفاعلات الدوائية، وتقييم الحاجة</Text>
          </View>
          <Pill size={24} color={colors.goldBright} />
        </View>
      </TouchableOpacity>

      {/* Nutrition Profile Card */}
      <SectionHeader
        title="الملف الغذائي للاعب"
        actionLabel={np ? 'تعديل الملف' : 'إنشاء الملف'}
        onAction={() => navigation.navigate('NutritionProfileForm')}
      />
      {nutProfileQuery.isLoading ? (
        <LoadingSkeleton count={1} />
      ) : nutProfileQuery.isError ? (
        <EmptyStateView
          title="لم يتم إعداد الملف الغذائي بعد"
          message="أدخل الوزن والطول والمركز والهدف الرياضي لحساب احتياجك اليومي بدقة."
          actionLabel="إعداد الملف الغذائي"
          onAction={() => navigation.navigate('NutritionProfileForm')}
        />
      ) : np ? (
        <GlassCard variant="hero" style={styles.cardGap}>
          <View style={styles.rowBetween}>
            <StatusBadge label={ATHLETIC_GOAL_LABELS[np.athletic_goal]} />
            <Text style={styles.cardTitle}>
              {np.weight_kg} كغ • {np.height_cm} سم • {np.age} سنة
            </Text>
          </View>
          <Text style={styles.subText}>
            المركز: {POSITION_LABELS[np.position]} • {TRAINING_PHASE_LABELS[np.training_phase]} ({np.weekly_sessions} حصص/أسبوع)
          </Text>

          <View style={styles.macrosGrid}>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{np.daily_calorie_target ?? '—'}</Text>
              <Text style={styles.macroLbl}>سعرة/يوم</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{np.carbs_target_g ?? '—'}g</Text>
              <Text style={styles.macroLbl}>كربوهيدرات</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{np.protein_target_g ?? '—'}g</Text>
              <Text style={styles.macroLbl}>بروتين</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={styles.macroNum}>{np.hydration_target_ml ?? '—'}</Text>
              <Text style={styles.macroLbl}>مل سوائل</Text>
            </View>
          </View>
        </GlassCard>
      ) : null}

      {/* Generated Nutrition Plans */}
      <SectionHeader
        title="الخطط الغذائية حسب الحصة"
        actionLabel="خطة جديدة"
        onAction={() => navigation.navigate('NutritionPlanForm')}
      />
      {plansQuery.isLoading ? (
        <LoadingSkeleton count={2} />
      ) : plansQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(plansQuery.error)}
          onRetry={() => plansQuery.refetch()}
        />
      ) : !plansQuery.data?.length ? (
        <EmptyStateView
          title="لا توجد خطط غذائية محفوظة"
          message="استخدم المساعد الغذائي حسب الحصة لتوليد توزيع الوجبات والمغذيات الكبرى."
          actionLabel="توليد خطة الآن"
          onAction={() => navigation.navigate('NutritionPlanForm')}
        />
      ) : (
        plansQuery.data.map((plan) => (
          <GlassCard key={plan.id} style={styles.cardGap}>
            <View style={styles.rowBetween}>
              <StatusBadge label={SESSION_INTENSITY_LABELS[plan.session_type]} />
              <View style={styles.iconRow}>
                <Utensils size={16} color={colors.goldBright} />
                <Text style={styles.cardTitle}>
                  {formatDateAr(plan.plan_date)} • {plan.total_calories} سعرة
                </Text>
              </View>
            </View>

            <Text style={styles.subText}>
              كربوهيدرات: {plan.carbs_g}g • بروتين: {plan.protein_g}g • دهون: {plan.fat_g}g • ترطيب: {plan.hydration_target_ml} مل
            </Text>

            {plan.meal_recommendations.length > 0 ? (
              <View style={styles.mealsBox}>
                {plan.meal_recommendations.map((meal, idx) => (
                  <Text key={idx} style={styles.mealText}>
                    • {String(meal.timing ?? meal.meal ?? meal.name ?? 'وجبة')}:{' '}
                    {String(meal.suggestion ?? meal.description ?? meal.foods ?? JSON.stringify(meal))}
                  </Text>
                ))}
              </View>
            ) : null}

            {plan.coach_notes ? (
              <Text style={styles.coachNote}>ملاحظة المدرب: {plan.coach_notes}</Text>
            ) : null}

            {canCoachEdit ? (
              <PrimaryButton
                title="مراجعة وتعديل الخطة (مدرب / أخصائي)"
                variant="outline"
                compact
                onPress={() => navigation.navigate('NutritionPlanForm', { existingPlan: plan })}
                icon={<Edit3 size={14} color={colors.goldBright} />}
              />
            ) : null}
          </GlassCard>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  supplementsBanner: {
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.goldMuted,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  supRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  supTextWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  supTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 13,
    textAlign: 'right',
  },
  supSub: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
    textAlign: 'right',
  },
  cardGap: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  iconRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  macrosGrid: {
    flexDirection: 'row-reverse',
    gap: spacing.xs,
    marginTop: 4,
  },
  macroBox: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
  },
  macroNum: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinBold,
    fontSize: 14,
  },
  macroLbl: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 10,
  },
  mealsBox: {
    gap: 4,
    paddingTop: 4,
  },
  mealText: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'right',
  },
  coachNote: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
    textAlign: 'right',
  },
});
