import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, CheckCircle2, HeartPulse, Plus } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PlayerTargetBanner } from '@/components/common/PlayerTargetBanner';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { TrendLineChart } from '@/components/charts/TrendLineChart';
import { recoveryService } from '@/api/services/recoveryService';
import { wellnessService } from '@/api/services/wellnessService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { ALERT_SEVERITY_META, READINESS_STATUS_META } from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

export function RecoveryHubScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const checkinsQuery = useQuery({
    queryKey: ['wellness', 'checkins', playerId],
    queryFn: () => wellnessService.listCheckins(playerId),
    enabled: Boolean(playerId),
  });

  const alertsQuery = useQuery({
    queryKey: ['wellness', 'alerts', playerId],
    queryFn: () => wellnessService.listFatigueAlerts(playerId),
    enabled: Boolean(playerId),
  });

  const prescriptionsQuery = useQuery({
    queryKey: ['recovery', 'prescriptions', playerId],
    queryFn: () => recoveryService.listPlayerPrescriptions(playerId),
    enabled: Boolean(playerId),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (alertId: string) => wellnessService.acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wellness', 'alerts', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert('تم الاعتماد', 'تم تأكيد الاطلاع على تنبيه الإجهاد.');
    },
    onError: (err) => Alert.alert('تعذر الإجراء', extractApiErrorMessage(err)),
  });

  const completePrescriptionMutation = useMutation({
    mutationFn: (id: string) => recoveryService.completePrescription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recovery', 'prescriptions', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const checkins = checkinsQuery.data ?? [];
  const chartData = [...checkins]
    .slice(0, 10)
    .reverse()
    .map((c) => ({ label: c.checkin_date.slice(5), value: c.readiness_score }));

  const isRefreshing =
    checkinsQuery.isRefetching || alertsQuery.isRefetching || prescriptionsQuery.isRefetching;

  return (
    <AppScreen
      refreshing={isRefreshing}
      onRefresh={() => {
        checkinsQuery.refetch();
        alertsQuery.refetch();
        prescriptionsQuery.refetch();
      }}
    >
      <PlayerTargetBanner />

      <View style={styles.topButtons}>
        <PrimaryButton
          title="تسجيل الفحص الصباحي"
          compact
          onPress={() => navigation.navigate('MorningCheckin')}
          icon={<HeartPulse size={15} color={colors.bgDeep} />}
          style={styles.flexBtn}
        />
        <PrimaryButton
          title="توليد وصفة استشفاء"
          variant="outline"
          compact
          onPress={() => navigation.navigate('DailyPrescriptionForm')}
          icon={<Plus size={15} color={colors.goldBright} />}
          style={styles.flexBtn}
        />
      </View>

      {/* Readiness Trend */}
      <SectionHeader title="منحنى الجاهزية والنوم" subtitle="آخر التقييمات الصباحية" />
      {checkinsQuery.isLoading ? (
        <LoadingSkeleton count={2} />
      ) : checkinsQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(checkinsQuery.error)}
          onRetry={() => checkinsQuery.refetch()}
        />
      ) : checkins.length === 0 ? (
        <EmptyStateView
          title="لا توجد فحوصات مسجلة"
          message="أكمل أول فحص صباحي لتتبع منحنى الجاهزية والتعافي."
          actionLabel="بدء الفحص الصباحي"
          onAction={() => navigation.navigate('MorningCheckin')}
        />
      ) : (
        <>
          <GlassCard style={styles.cardGap}>
            <TrendLineChart data={chartData} unit="%" />
          </GlassCard>
          {checkins.slice(0, 5).map((item) => {
            const meta = READINESS_STATUS_META[item.readiness_status];
            return (
              <GlassCard key={item.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge label={`${Math.round(item.readiness_score)}% • ${meta.label}`} color={meta.color} bgColor={meta.bg} />
                  <Text style={styles.cardTitle}>{formatDateAr(item.checkin_date)}</Text>
                </View>
                <Text style={styles.subText}>
                  النوم: {item.sleep_hours} س (جودة {item.sleep_quality}/10) • الإرهاق: {item.fatigue_score}/10 • الألم: {item.doms_score}/10
                </Text>
              </GlassCard>
            );
          })}
        </>
      )}

      {/* Fatigue Alerts */}
      <SectionHeader title="إنذارات الإجهاد المبكر" />
      {alertsQuery.isLoading ? (
        <LoadingSkeleton count={1} />
      ) : alertsQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(alertsQuery.error)}
          onRetry={() => alertsQuery.refetch()}
        />
      ) : !alertsQuery.data?.length ? (
        <EmptyStateView
          title="لا توجد إنذارات إجهاد"
          message="حالة اللاعب مستقرة ولم يتم رصد مؤشرات إجهاد مبكرة."
        />
      ) : (
        alertsQuery.data.map((alert) => {
          const sev = ALERT_SEVERITY_META[alert.severity];
          const isAcked = Boolean(alert.acknowledged_at);
          return (
            <GlassCard key={alert.id} style={styles.cardGap}>
              <View style={styles.rowBetween}>
                <StatusBadge label={sev.label} color={sev.color} bgColor={sev.bg} />
                <View style={styles.iconRow}>
                  <AlertTriangle size={16} color={sev.color} />
                  <Text style={styles.cardTitle}>{formatDateAr(alert.alert_date)}</Text>
                </View>
              </View>
              <Text style={styles.bodyText}>{alert.recommended_action}</Text>
              <Text style={styles.subText}>
                الأسباب: {alert.trigger_reasons.join(' • ')}
                {alert.acwr_ratio != null ? ` • ACWR: ${alert.acwr_ratio.toFixed(2)}` : ''}
              </Text>
              {isAcked ? (
                <StatusBadge
                  label="تم الاطلاع والاعتماد"
                  color={colors.success}
                  bgColor={colors.successBg}
                />
              ) : (
                <PrimaryButton
                  title="اعتماد التنبيه (للمدرب / الأخصائي)"
                  variant="secondary"
                  compact
                  loading={acknowledgeMutation.isPending}
                  onPress={() => acknowledgeMutation.mutate(alert.id)}
                  icon={<Check size={14} color={colors.textPrimary} />}
                />
              )}
            </GlassCard>
          );
        })
      )}

      {/* Daily Recovery Prescriptions */}
      <SectionHeader title="وصفات الاستشفاء اليومية" />
      {prescriptionsQuery.isLoading ? (
        <LoadingSkeleton count={2} />
      ) : prescriptionsQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(prescriptionsQuery.error)}
          onRetry={() => prescriptionsQuery.refetch()}
        />
      ) : !prescriptionsQuery.data?.length ? (
        <EmptyStateView
          title="لا توجد وصفات استشفاء"
          message="أنشئ وصفة استشفاء يومية مخصصة لهذا اللاعب."
          actionLabel="توليد وصفة"
          onAction={() => navigation.navigate('DailyPrescriptionForm')}
        />
      ) : (
        prescriptionsQuery.data.map((rx) => (
          <GlassCard key={rx.id} style={styles.cardGap}>
            <View style={styles.rowBetween}>
              <StatusBadge
                label={rx.is_completed ? 'مكتملة' : 'قيد التنفيذ'}
                color={rx.is_completed ? colors.success : colors.goldBright}
                bgColor={rx.is_completed ? colors.successBg : colors.goldMuted}
              />
              <Text style={styles.cardTitle}>{formatDateAr(rx.prescription_date)}</Text>
            </View>
            <Text style={styles.bodyText}>التركيز الغذائي: {rx.nutrition_focus}</Text>
            <Text style={styles.subText}>
              النوم المستهدف: {rx.sleep_target_hours} س • الترطيب: {rx.hydration_target_ml} مل
            </Text>
            {rx.movement_recovery_plan.length > 0 ? (
              <View style={styles.planList}>
                {rx.movement_recovery_plan.map((step, i) => (
                  <Text key={i} style={styles.subText}>
                    • {String(step.title ?? step.name ?? step.activity ?? JSON.stringify(step))}
                  </Text>
                ))}
              </View>
            ) : null}
            {!rx.is_completed ? (
              <PrimaryButton
                title="تحديد كمكتملة"
                compact
                loading={completePrescriptionMutation.isPending}
                onPress={() => completePrescriptionMutation.mutate(rx.id)}
                icon={<CheckCircle2 size={14} color={colors.bgDeep} />}
              />
            ) : null}
          </GlassCard>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topButtons: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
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
  planList: {
    gap: 4,
    paddingTop: 4,
  },
});
