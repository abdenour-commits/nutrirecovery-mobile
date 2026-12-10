import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  HeartPulse,
  Moon,
  Pill,
  Sparkles,
  Utensils,
} from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { BrandMark } from '@/components/common/BrandMark';
import { GlassCard } from '@/components/common/GlassCard';
import { PlayerTargetBanner } from '@/components/common/PlayerTargetBanner';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { ReadinessRing } from '@/components/charts/ReadinessRing';
import { dashboardService } from '@/api/services/dashboardService';
import { nutritionService } from '@/api/services/nutritionService';
import { recoveryService } from '@/api/services/recoveryService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import {
  ALERT_SEVERITY_META,
  READINESS_STATUS_META,
  SESSION_INTENSITY_LABELS,
} from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr, getGreetingAr } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export function PlayerDashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);

  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const dashboardQuery = useQuery({
    queryKey: ['dashboard', 'player', playerId],
    queryFn: () => dashboardService.getPlayerDashboard(playerId),
    enabled: Boolean(playerId),
  });

  const quickHydrationMutation = useMutation({
    mutationFn: (amountMl: number) =>
      nutritionService.logHydration({
        player_id: playerId,
        amount_ml: amountMl,
        beverage_type: 'water',
        electrolytes_included: false,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
    },
    onError: (err) => Alert.alert('تعذر تسجيل الترطيب', extractApiErrorMessage(err)),
  });

  const completePrescriptionMutation = useMutation({
    mutationFn: (prescriptionId: string) => recoveryService.completePrescription(prescriptionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      queryClient.invalidateQueries({ queryKey: ['recovery', 'prescriptions', playerId] });
      Alert.alert('أحسنت', 'تم تأكيد إتمام وصفة الاستشفاء اليومية.');
    },
    onError: (err) => Alert.alert('تعذر التحديث', extractApiErrorMessage(err)),
  });

  const data = dashboardQuery.data;
  const checkin = data?.latest_checkin;
  const statusMeta = checkin ? READINESS_STATUS_META[checkin.readiness_status] : null;
  const hydrationTarget = data?.hydration_target_ml || 3000;
  const hydrationCurrent = data?.today_hydration_ml ?? 0;
  const hydrationPct = Math.min(100, Math.round((hydrationCurrent / hydrationTarget) * 100));

  return (
    <AppScreen
      refreshing={dashboardQuery.isRefetching}
      onRefresh={() => dashboardQuery.refetch()}
    >
      <View style={styles.topBar}>
        <BrandMark size={40} />
        <TouchableOpacity
          style={styles.checkinPill}
          onPress={() => navigation.navigate('MorningCheckin')}
        >
          <Sparkles size={14} color={colors.bgDeep} />
          <Text style={styles.checkinPillText}>تقييم الصباح</Text>
        </TouchableOpacity>
      </View>

      <PlayerTargetBanner />

      <View style={styles.greetingBox}>
        <Text style={styles.greeting}>{getGreetingAr()}</Text>
        <Text style={styles.playerName}>
          {data?.full_name ?? profile?.full_name ?? 'لاعب NutriRecovery'}
        </Text>
        <Text style={styles.dateText}>{formatDateAr(data?.today)}</Text>
      </View>

      {dashboardQuery.isLoading ? (
        <LoadingSkeleton count={4} />
      ) : dashboardQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(dashboardQuery.error)}
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : !data ? (
        <EmptyStateView
          title="لا توجد بيانات متاحة بعد"
          message="ابدأ بتسجيل فحصك الصباحي لعرض مؤشر الجاهزية وخطط الاستشفاء."
          actionLabel="تسجيل الفحص الصباحي"
          onAction={() => navigation.navigate('MorningCheckin')}
        />
      ) : (
        <>
          {/* Main Recovery Hero Card */}
          <GlassCard variant="hero" style={styles.heroCard}>
            <View style={styles.heroRow}>
              <ReadinessRing
                score={checkin?.readiness_score ?? null}
                status={checkin?.readiness_status ?? null}
                size={128}
              />
              <View style={styles.heroInfo}>
                <Text style={styles.heroHeading}>الجاهزية للمباراة والتدريب</Text>
                {statusMeta ? (
                  <StatusBadge
                    label={statusMeta.label}
                    color={statusMeta.color}
                    bgColor={statusMeta.bg}
                  />
                ) : (
                  <StatusBadge
                    label="لم يُسجَّل فحص صباحي اليوم"
                    color={colors.textMuted}
                    bgColor={colors.surfaceGlassStrong}
                  />
                )}

                {checkin ? (
                  <View style={styles.miniMetrics}>
                    <View style={styles.metricItem}>
                      <Moon size={14} color={colors.goldBright} />
                      <Text style={styles.metricText}>{checkin.sleep_hours} س نوم</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <HeartPulse size={14} color={colors.goldBright} />
                      <Text style={styles.metricText}>إرهاق {checkin.fatigue_score}/10</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Activity size={14} color={colors.goldBright} />
                      <Text style={styles.metricText}>ألم عضلي {checkin.doms_score}/10</Text>
                    </View>
                  </View>
                ) : (
                  <PrimaryButton
                    title="أدخل فحص الصباح الآن"
                    compact
                    onPress={() => navigation.navigate('MorningCheckin')}
                  />
                )}
              </View>
            </View>
          </GlassCard>

          {/* Quick Actions Grid */}
          <SectionHeader title="الوصول السريع" />
          <View style={styles.quickGrid}>
            <TouchableOpacity
              style={styles.quickItem}
              onPress={() => navigation.navigate('MorningCheckin')}
            >
              <HeartPulse size={20} color={colors.goldBright} />
              <Text style={styles.quickLabel}>الفحص الصباحي</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() => navigation.navigate('PerformanceLab')}
            >
              <Activity size={20} color={colors.goldBright} />
              <Text style={styles.quickLabel}>مختبر الأداء</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() => navigation.navigate('SupplementsHub')}
            >
              <Pill size={20} color={colors.goldBright} />
              <Text style={styles.quickLabel}>المكملات الذكية</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickItem}
              onPress={() => navigation.navigate('HydrationLog')}
            >
              <Droplets size={20} color={colors.info} />
              <Text style={styles.quickLabel}>سجل الترطيب</Text>
            </TouchableOpacity>
          </View>

          {/* Hydration Progress Card */}
          <SectionHeader
            title="الترطيب اليومي"
            actionLabel="تسجيل مخصص"
            onAction={() => navigation.navigate('HydrationLog')}
          />
          <GlassCard style={styles.cardGap}>
            <View style={styles.rowBetween}>
              <Text style={styles.hydrationValue}>
                {hydrationCurrent} / {hydrationTarget} مل ({hydrationPct}%)
              </Text>
              <View style={styles.iconRow}>
                <Droplets size={18} color={colors.info} />
                <Text style={styles.cardTitle}>استهلاك السوائل</Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${hydrationPct}%` }]} />
            </View>
            <View style={styles.quickHydrationRow}>
              <PrimaryButton
                title="+250 مل"
                variant="secondary"
                compact
                loading={quickHydrationMutation.isPending}
                onPress={() => quickHydrationMutation.mutate(250)}
                style={styles.flexBtn}
              />
              <PrimaryButton
                title="+500 مل"
                variant="outline"
                compact
                loading={quickHydrationMutation.isPending}
                onPress={() => quickHydrationMutation.mutate(500)}
                style={styles.flexBtn}
              />
            </View>
          </GlassCard>

          {/* Open Fatigue Alerts */}
          {data.open_fatigue_alerts.length > 0 ? (
            <>
              <SectionHeader title="تنبيهات الإجهاد المبكر" />
              {data.open_fatigue_alerts.map((alert) => {
                const sev = ALERT_SEVERITY_META[alert.severity];
                return (
                  <GlassCard key={alert.id} style={styles.cardGap}>
                    <View style={styles.rowBetween}>
                      <StatusBadge label={sev.label} color={sev.color} bgColor={sev.bg} />
                      <View style={styles.iconRow}>
                        <AlertTriangle size={16} color={sev.color} />
                        <Text style={styles.cardTitle}>إنذار إجهاد ({formatDateAr(alert.alert_date)})</Text>
                      </View>
                    </View>
                    <Text style={styles.bodyText}>{alert.recommended_action}</Text>
                    {alert.trigger_reasons.length > 0 ? (
                      <Text style={styles.subText}>
                        الأسباب: {alert.trigger_reasons.join(' • ')}
                      </Text>
                    ) : null}
                  </GlassCard>
                );
              })}
            </>
          ) : null}

          {/* Today's Recovery Prescription */}
          <SectionHeader
            title="وصفة الاستشفاء اليومية"
            actionLabel="إنشاء وصفة"
            onAction={() => navigation.navigate('DailyPrescriptionForm')}
          />
          {data.today_recovery_prescription ? (
            <GlassCard style={styles.cardGap}>
              <View style={styles.rowBetween}>
                <StatusBadge
                  label={
                    data.today_recovery_prescription.is_completed
                      ? 'مكتملة'
                      : 'قيد التنفيذ'
                  }
                  color={
                    data.today_recovery_prescription.is_completed
                      ? colors.success
                      : colors.goldBright
                  }
                  bgColor={
                    data.today_recovery_prescription.is_completed
                      ? colors.successBg
                      : colors.goldMuted
                  }
                />
                <Text style={styles.cardTitle}>
                  تركيز اليوم: {data.today_recovery_prescription.nutrition_focus}
                </Text>
              </View>
              <Text style={styles.subText}>
                هدف النوم: {data.today_recovery_prescription.sleep_target_hours} ساعات • هدف الترطيب:{' '}
                {data.today_recovery_prescription.hydration_target_ml} مل
              </Text>
              {data.today_recovery_prescription.coach_notes ? (
                <Text style={styles.bodyText}>
                  ملاحظات المدرب: {data.today_recovery_prescription.coach_notes}
                </Text>
              ) : null}
              {!data.today_recovery_prescription.is_completed ? (
                <PrimaryButton
                  title="تأكيد إتمام الوصفة اليومية"
                  compact
                  loading={completePrescriptionMutation.isPending}
                  onPress={() =>
                    completePrescriptionMutation.mutate(
                      data.today_recovery_prescription!.id
                    )
                  }
                  icon={<CheckCircle2 size={15} color={colors.bgDeep} />}
                />
              ) : null}
            </GlassCard>
          ) : (
            <EmptyStateView
              title="لا توجد وصفة استشفاء لليوم"
              message="أنشئ وصفة استشفاء مخصصة حسب شدة الحصة أو يوم ما بعد المباراة."
              actionLabel="توليد وصفة اليوم"
              onAction={() => navigation.navigate('DailyPrescriptionForm')}
            />
          )}

          {/* Today's Nutrition Plan */}
          <SectionHeader
            title="خطة التغذية اليومية"
            actionLabel="توليد خطة"
            onAction={() => navigation.navigate('NutritionPlanForm')}
          />
          {data.today_nutrition_plan ? (
            <GlassCard style={styles.cardGap}>
              <View style={styles.rowBetween}>
                <StatusBadge
                  label={SESSION_INTENSITY_LABELS[data.today_nutrition_plan.session_type]}
                />
                <View style={styles.iconRow}>
                  <Utensils size={16} color={colors.goldBright} />
                  <Text style={styles.cardTitle}>
                    {data.today_nutrition_plan.total_calories} سعرة حرارية
                  </Text>
                </View>
              </View>
              <View style={styles.macrosRow}>
                <View style={styles.macroPill}>
                  <Text style={styles.macroVal}>{data.today_nutrition_plan.carbs_g} جم</Text>
                  <Text style={styles.macroLbl}>كربوهيدرات</Text>
                </View>
                <View style={styles.macroPill}>
                  <Text style={styles.macroVal}>{data.today_nutrition_plan.protein_g} جم</Text>
                  <Text style={styles.macroLbl}>بروتين</Text>
                </View>
                <View style={styles.macroPill}>
                  <Text style={styles.macroVal}>{data.today_nutrition_plan.fat_g} جم</Text>
                  <Text style={styles.macroLbl}>دهون</Text>
                </View>
              </View>
            </GlassCard>
          ) : (
            <EmptyStateView
              title="لا توجد خطة غذائية لليوم"
              message="استخدم المساعد الغذائي حسب الحصة لتحديد السعرات والوجبات المناسبة."
              actionLabel="فتح المساعد الغذائي"
              onAction={() => navigation.navigate('NutritionPlanForm')}
            />
          )}

          {/* Active Supplements */}
          <SectionHeader
            title="المكملات الفعالة"
            actionLabel="مركز المكملات"
            onAction={() => navigation.navigate('SupplementsHub')}
          />
          {data.active_supplements.length > 0 ? (
            data.active_supplements.map((plan) => (
              <GlassCard key={plan.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge
                    label={plan.loading_phase_active ? 'مرحلة تحميل' : 'جرعة منتظمة'}
                    color={colors.goldBright}
                    bgColor={colors.goldMuted}
                  />
                  <View style={styles.iconRow}>
                    <Flame size={16} color={colors.goldBright} />
                    <Text style={styles.cardTitle}>{plan.calculated_dose}</Text>
                  </View>
                </View>
                <Text style={styles.subText}>{plan.administration_method}</Text>
              </GlassCard>
            ))
          ) : (
            <EmptyStateView
              title="لا توجد خطط مكملات نشطة"
              message="تحقق من محرك الجرعات الذكي أو أجرِ تقييم الحاجة للمكملات."
              actionLabel="استعراض المكملات"
              onAction={() => navigation.navigate('SupplementsHub')}
            />
          )}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkinPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.goldBright,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  checkinPillText: {
    color: colors.bgDeep,
    fontFamily: typography.fontArabicBold,
    fontSize: 12,
  },
  greetingBox: {
    alignItems: 'flex-end',
    gap: 2,
  },
  greeting: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 13,
  },
  playerName: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicExtraBold,
    fontSize: 22,
    textAlign: 'right',
  },
  dateText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
  },
  heroCard: {
    padding: spacing.lg,
  },
  heroRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.lg,
  },
  heroInfo: {
    flex: 1,
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  heroHeading: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 16,
    textAlign: 'right',
  },
  miniMetrics: {
    gap: 4,
    alignItems: 'flex-end',
  },
  metricItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  metricText: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
  },
  quickGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickItem: {
    width: '23%',
    flexGrow: 1,
    minWidth: 74,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceGlass,
    alignItems: 'center',
    gap: 6,
  },
  quickLabel: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 11,
    textAlign: 'center',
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
    textAlign: 'right',
  },
  hydrationValue: {
    color: colors.info,
    fontFamily: typography.fontLatinBold,
    fontSize: 12,
  },
  progressTrack: {
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.info,
  },
  quickHydrationRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
    marginTop: 4,
  },
  flexBtn: {
    flex: 1,
  },
  bodyText: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  macrosRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
    marginTop: 4,
  },
  macroPill: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceGlassStrong,
    alignItems: 'center',
  },
  macroVal: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
  },
  macroLbl: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
  },
});
