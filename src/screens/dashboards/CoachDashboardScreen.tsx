import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ClipboardList, Shield, Users } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { AppInput } from '@/components/forms/AppInput';
import { ScaleSelector } from '@/components/forms/ScaleSliderInput';
import { authService } from '@/api/services/authService';
import { dashboardService } from '@/api/services/dashboardService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { ALERT_SEVERITY_META, READINESS_STATUS_META } from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr, todayIsoDate } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export function CoachDashboardScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'CoachDashboard'>>();
  const selectedTeamId = useAuthStore((s) => s.selectedTeamId);
  const setSelectedTeamId = useAuthStore((s) => s.setSelectedTeamId);
  const setSelectedPlayerId = useAuthStore((s) => s.setSelectedPlayerId);

  const teamsQuery = useQuery({
    queryKey: ['auth', 'teams'],
    queryFn: () => authService.listTeams(),
  });

  const activeTeamId = route.params?.teamId ?? selectedTeamId ?? teamsQuery.data?.[0]?.id ?? '';

  const coachQuery = useQuery({
    queryKey: ['dashboard', 'coach', activeTeamId],
    queryFn: () => dashboardService.getCoachDashboard(activeTeamId),
    enabled: Boolean(activeTeamId),
  });

  // Pilot Evaluation form state (POST /api/v1/dashboard/pilot-evaluations)
  const [showPilotForm, setShowPilotForm] = useState(false);
  const [timeSavedMin, setTimeSavedMin] = useState('45');
  const [adherenceRate, setAdherenceRate] = useState('88');
  const [decisionsImproved, setDecisionsImproved] = useState(true);
  const [adoptionScore, setAdoptionScore] = useState(9);
  const [coachFeedback, setCoachFeedback] = useState('');

  const pilotMutation = useMutation({
    mutationFn: () =>
      dashboardService.createPilotEvaluation({
        team_id: activeTeamId,
        evaluation_date: todayIsoDate(),
        coach_time_saved_minutes: Number(timeSavedMin),
        player_adherence_rate: Number(adherenceRate),
        pre_match_decisions_improved: decisionsImproved,
        technology_adoption_score: adoptionScore,
        coach_feedback: coachFeedback.trim() || null,
      }),
    onSuccess: (res) => {
      setShowPilotForm(false);
      setCoachFeedback('');
      Alert.alert(
        'تم تسجيل التقييم',
        `تم حفظ تقييم الدراسة التجريبية بتاريخ ${formatDateAr(res.evaluation_date)}.`
      );
    },
    onError: (err) => Alert.alert('تعذر الحفظ', extractApiErrorMessage(err)),
  });

  const data = coachQuery.data;

  return (
    <AppScreen
      refreshing={coachQuery.isRefetching || teamsQuery.isRefetching}
      onRefresh={() => {
        teamsQuery.refetch();
        if (activeTeamId) coachQuery.refetch();
      }}
    >
      {/* Team Switcher */}
      {teamsQuery.data && teamsQuery.data.length > 0 ? (
        <View style={styles.teamsStrip}>
          {teamsQuery.data.map((team) => {
            const active = team.id === activeTeamId;
            return (
              <TouchableOpacity
                key={team.id}
                onPress={() => setSelectedTeamId(team.id)}
                style={[styles.teamChip, active && styles.teamChipActive]}
              >
                <Text style={[styles.teamChipText, active && styles.teamChipTextActive]}>
                  {team.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {!activeTeamId ? (
        <EmptyStateView
          title="لا يوجد فريق محدد"
          message="أنشئ فريقاً أو اختر فريقاً من شاشة الفرق والمواسم لعرض لوحة المدرب."
          actionLabel="إدارة الفرق"
          onAction={() => navigation.navigate('TeamsManagement')}
        />
      ) : coachQuery.isLoading ? (
        <LoadingSkeleton count={3} />
      ) : coachQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(coachQuery.error)}
          onRetry={() => coachQuery.refetch()}
        />
      ) : data ? (
        <>
          <GlassCard variant="hero" style={styles.cardGap}>
            <View style={styles.rowBetween}>
              <StatusBadge label={formatDateAr(data.date)} />
              <View style={styles.iconRow}>
                <Shield size={18} color={colors.goldBright} />
                <Text style={styles.teamTitle}>{data.team_name}</Text>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <View style={styles.kpiBox}>
                <Text style={styles.kpiVal}>{data.total_players}</Text>
                <Text style={styles.kpiLbl}>اللاعبون</Text>
              </View>
              <View style={styles.kpiBox}>
                <Text style={styles.kpiVal}>{Math.round(data.checkin_compliance_rate)}%</Text>
                <Text style={styles.kpiLbl}>نسبة الالتزام</Text>
              </View>
              <View style={styles.kpiBox}>
                <Text style={styles.kpiVal}>
                  {data.average_readiness_score != null
                    ? `${Math.round(data.average_readiness_score)}%`
                    : '—'}
                </Text>
                <Text style={styles.kpiLbl}>متوسط الجاهزية</Text>
              </View>
              <View style={styles.kpiBox}>
                <Text style={[styles.kpiVal, { color: colors.danger }]}>
                  {data.players_needing_attention}
                </Text>
                <Text style={styles.kpiLbl}>يحتاج متابعة</Text>
              </View>
            </View>
          </GlassCard>

          <PrimaryButton
            title={showPilotForm ? 'إخفاء نموذج تقييم الدراسة التجريبية' : 'تسجيل تقييم الدراسة التجريبية (Pilot Study)'}
            variant="outline"
            compact
            onPress={() => setShowPilotForm((v) => !v)}
            icon={<ClipboardList size={15} color={colors.goldBright} />}
          />

          {showPilotForm ? (
            <GlassCard variant="gold" style={styles.cardGap}>
              <Text style={styles.formTitle}>تقييم فعالية المنصة للمدرب</Text>
              <AppInput
                label="الوقت الموفر للمدرب (بالدقائق)"
                value={timeSavedMin}
                onChangeText={setTimeSavedMin}
                keyboardType="number-pad"
                ltr
              />
              <AppInput
                label="نسبة التزام اللاعبين (0 - 100%)"
                value={adherenceRate}
                onChangeText={setAdherenceRate}
                keyboardType="decimal-pad"
                ltr
              />
              <ScaleSelector
                label="درجة تبني التقنية وسهولة الاستخدام"
                value={adoptionScore}
                onChange={setAdoptionScore}
              />
              <View style={styles.switchRow}>
                <Switch
                  value={decisionsImproved}
                  onValueChange={setDecisionsImproved}
                  trackColor={{ false: '#3F2730', true: colors.gold }}
                  thumbColor={colors.textPrimary}
                />
                <Text style={styles.switchLabel}>تحسنت قرارات التشكيلة قبل المباراة؟</Text>
              </View>
              <AppInput
                label="ملاحظات المدرب"
                value={coachFeedback}
                onChangeText={setCoachFeedback}
                multiline
              />
              <PrimaryButton
                title="إرسال التقييم"
                loading={pilotMutation.isPending}
                onPress={() => pilotMutation.mutate()}
              />
            </GlassCard>
          ) : null}

          <SectionHeader
            title="بطاقات جاهزية اللاعبين"
            subtitle="اضغط على أي لاعب لفتح لوحته التفصيلية"
          />
          {data.player_cards.length === 0 ? (
            <EmptyStateView
              title="لا يوجد لاعبون في الفريق"
              message="قم بإسناد لاعبين إلى هذا الفريق من شاشة الفرق والمواسم."
              actionLabel="إسناد لاعبين"
              onAction={() => navigation.navigate('TeamsManagement')}
            />
          ) : (
            data.player_cards.map((card) => {
              const rMeta = card.readiness_status
                ? READINESS_STATUS_META[card.readiness_status]
                : null;
              const aMeta = card.open_alert_severity
                ? ALERT_SEVERITY_META[card.open_alert_severity]
                : null;

              return (
                <TouchableOpacity
                  key={card.player_id}
                  activeOpacity={0.85}
                  onPress={async () => {
                    await setSelectedPlayerId(card.player_id);
                    navigation.navigate('MainTabs', { screen: 'HomeTab' });
                  }}
                >
                  <GlassCard style={styles.cardGap}>
                    <View style={styles.rowBetween}>
                      {rMeta ? (
                        <StatusBadge
                          label={`${Math.round(card.latest_readiness_score ?? 0)}% • ${rMeta.label}`}
                          color={rMeta.color}
                          bgColor={rMeta.bg}
                        />
                      ) : (
                        <StatusBadge
                          label="بدون فحص"
                          color={colors.textSecondary}
                          bgColor={colors.surfaceGlassStrong}
                        />
                      )}
                      <View style={styles.iconRow}>
                        <Users size={16} color={colors.goldBright} />
                        <Text style={styles.playerName}>
                          {card.jersey_number ? `#${card.jersey_number} ` : ''}
                          {card.full_name}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.subText}>
                      المركز: {card.position ?? '—'} • النوم: {card.sleep_hours ?? '—'} س • الترطيب:{' '}
                      {Math.round(card.hydration_progress_pct)}% • الحمل الأسبوعي: {Math.round(card.weekly_load_au)} AU
                    </Text>

                    <View style={styles.rowBetween}>
                      {aMeta ? (
                        <StatusBadge
                          label={`إنذار: ${aMeta.label}`}
                          color={aMeta.color}
                          bgColor={aMeta.bg}
                        />
                      ) : (
                        <View />
                      )}
                      <Text style={styles.recText}>{card.match_starter_recommendation}</Text>
                    </View>
                  </GlassCard>
                </TouchableOpacity>
              );
            })
          )}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  teamsStrip: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  teamChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceGlass,
  },
  teamChipActive: {
    backgroundColor: colors.goldMuted,
    borderColor: colors.goldBright,
  },
  teamChipText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 12,
  },
  teamChipTextActive: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
  },
  cardGap: { gap: spacing.sm },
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
  teamTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
  },
  kpiRow: {
    flexDirection: 'row-reverse',
    gap: spacing.xs,
    marginTop: 4,
  },
  kpiBox: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
  },
  kpiVal: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinBold,
    fontSize: 16,
  },
  kpiLbl: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 10,
    textAlign: 'center',
  },
  formTitle: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
    textAlign: 'right',
  },
  switchRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  switchLabel: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 13,
    textAlign: 'right',
  },
  playerName: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 15,
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  recText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 12,
    textAlign: 'right',
    flex: 1,
  },
});
