import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, ClipboardCheck, Stethoscope } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { dashboardService } from '@/api/services/dashboardService';
import { wellnessService } from '@/api/services/wellnessService';
import { ALERT_SEVERITY_META } from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

export function SpecialistDashboardScreen() {
  const queryClient = useQueryClient();

  const specialistQuery = useQuery({
    queryKey: ['dashboard', 'specialist'],
    queryFn: () => dashboardService.getSpecialistDashboard(),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: (alertId: string) => wellnessService.acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'specialist'] });
      Alert.alert('تم الاعتماد', 'تم اعتماد التنبيه السريري بنجاح.');
    },
    onError: (err) => Alert.alert('تعذر الإجراء', extractApiErrorMessage(err)),
  });

  const data = specialistQuery.data;

  return (
    <AppScreen
      refreshing={specialistQuery.isRefetching}
      onRefresh={() => specialistQuery.refetch()}
    >
      {specialistQuery.isLoading ? (
        <LoadingSkeleton count={3} />
      ) : specialistQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(specialistQuery.error)}
          onRetry={() => specialistQuery.refetch()}
        />
      ) : data ? (
        <>
          <GlassCard variant="hero" style={styles.heroCard}>
            <View style={styles.iconRow}>
              <Stethoscope size={22} color={colors.goldBright} />
              <Text style={styles.heroTitle}>لوحة الأخصائي السريري</Text>
            </View>
            <Text style={styles.heroSub}>
              مراجعات معلقة للتقييم الدوائي/المكملات: {data.pending_reviews_count} • إنذارات حرجة مفتوحة:{' '}
              {data.open_critical_alerts.length}
            </Text>
          </GlassCard>

          <SectionHeader title="التقييمات السريرية المُعلَّمة" />
          {data.flagged_assessments.length === 0 ? (
            <EmptyStateView
              title="لا توجد تقييمات معلقة"
              message="جميع تقييمات المكملات والتعارضات الدوائية تمت مراجعتها."
            />
          ) : (
            data.flagged_assessments.map((item, idx) => (
              <GlassCard key={String(item.id ?? idx)} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge
                    label="مراجعة مطلوبة"
                    color={colors.warning}
                    bgColor={colors.warningBg}
                  />
                  <View style={styles.iconRow}>
                    <ClipboardCheck size={16} color={colors.goldBright} />
                    <Text style={styles.cardTitle}>
                      تقييم #{String(item.id ?? idx).slice(0, 8)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.bodyText}>
                  اللاعب: {String(item.player_id ?? '—')} • العمر: {String(item.age ?? '—')}
                </Text>
                {item.specialist_notes ? (
                  <Text style={styles.subText}>{String(item.specialist_notes)}</Text>
                ) : null}
              </GlassCard>
            ))
          )}

          <SectionHeader title="الإنذارات الحرجة المفتوحة" />
          {data.open_critical_alerts.length === 0 ? (
            <EmptyStateView
              title="لا توجد إنذارات حرجة"
              message="لا توجد تنبيهات إجهاد حرجة مفتوحة حالياً."
            />
          ) : (
            data.open_critical_alerts.map((alert) => {
              const sev = ALERT_SEVERITY_META[alert.severity];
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
                  </Text>
                  <PrimaryButton
                    title="اعتماد التنبيه الحرج"
                    variant="secondary"
                    compact
                    loading={acknowledgeMutation.isPending}
                    onPress={() => acknowledgeMutation.mutate(alert.id)}
                    icon={<Check size={14} color={colors.textPrimary} />}
                  />
                </GlassCard>
              );
            })
          )}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heroCard: { gap: spacing.xs },
  iconRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 18,
  },
  heroSub: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicMedium,
    fontSize: 13,
    textAlign: 'right',
  },
  cardGap: { gap: spacing.sm },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    textAlign: 'right',
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
});
