import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Award, Film, Plus, Timer } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PlayerTargetBanner } from '@/components/common/PlayerTargetBanner';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { TrendLineChart } from '@/components/charts/TrendLineChart';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { performanceService } from '@/api/services/performanceService';
import { useAuthStore } from '@/store/authStore';
import { SessionIntensity } from '@/types/api';
import { SESSION_INTENSITY_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage, formatDateAr } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type ActionForm = 'none' | 'session' | 'match' | 'test' | 'video';

const INTENSITY_OPTIONS = (Object.keys(SESSION_INTENSITY_LABELS) as SessionIntensity[]).map((k) => ({
  value: k,
  label: SESSION_INTENSITY_LABELS[k],
}));

export function PerformanceLabScreen() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const selectedTeamId = useAuthStore((s) => s.selectedTeamId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const [seasonFilter, setSeasonFilter] = useState('');
  const [activeForm, setActiveForm] = useState<ActionForm>('none');

  // Training Session state
  const [sessionType, setSessionType] = useState('تدريب تكتيكي + سرعات عالية');
  const [intensity, setIntensity] = useState<SessionIntensity>('high');
  const [durationMin, setDurationMin] = useState('75');
  const [rpe, setRpe] = useState('7');

  // Match state
  const [opponent, setOpponent] = useState('');
  const [competition, setCompetition] = useState('League');
  const [isHome, setIsHome] = useState(true);
  const [minutesPlayed, setMinutesPlayed] = useState('90');

  // Performance Test state
  const [verticalJump, setVerticalJump] = useState('44.5');
  const [sprint10m, setSprint10m] = useState('1.72');
  const [sprint20m, setSprint20m] = useState('2.95');
  const [strengthScore, setStrengthScore] = useState('82');
  const [testNotes, setTestNotes] = useState('');

  // Video Analysis state
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [analysisType, setAnalysisType] = useState('biomechanics');
  const [coachFeedback, setCoachFeedback] = useState('');

  const seasonFileQuery = useQuery({
    queryKey: ['performance', 'season-file', playerId, seasonFilter],
    queryFn: () =>
      performanceService.getSeasonDigitalFile(playerId, seasonFilter.trim() || null),
    enabled: Boolean(playerId),
  });

  const sessionMutation = useMutation({
    mutationFn: () =>
      performanceService.logTrainingSession({
        player_id: playerId,
        team_id: selectedTeamId ?? null,
        session_type: sessionType.trim(),
        intensity,
        duration_minutes: Number(durationMin),
        rpe: Number(rpe),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['performance', 'season-file', playerId] });
      setActiveForm('none');
      Alert.alert('تم التسجيل', `تم حساب الحمل الداخلي sRPE = ${res.internal_load_au} AU`);
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const matchMutation = useMutation({
    mutationFn: () => {
      if (!selectedTeamId) {
        throw new Error('يرجى تحديد فريق أولاً من شاشة الفرق والمواسم');
      }
      return performanceService.createMatch({
        team_id: selectedTeamId,
        opponent: opponent.trim(),
        match_datetime: new Date().toISOString(),
        is_home: isHome,
        competition: competition.trim() || 'League',
        minutes_played_by_player: {
          [playerId]: Number(minutesPlayed) || 90,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance', 'season-file', playerId] });
      setOpponent('');
      setActiveForm('none');
      Alert.alert('تم الحفظ', 'تم تسجيل المباراة ودقائق اللعب.');
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const testMutation = useMutation({
    mutationFn: () =>
      performanceService.recordPerformanceTest({
        player_id: playerId,
        vertical_jump_cm: verticalJump ? Number(verticalJump) : null,
        sprint_10m_sec: sprint10m ? Number(sprint10m) : null,
        sprint_20m_sec: sprint20m ? Number(sprint20m) : null,
        strength_score: strengthScore ? Number(strengthScore) : null,
        notes: testNotes.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance', 'season-file', playerId] });
      setActiveForm('none');
      Alert.alert('تم الحفظ', 'تم تسجيل اختبار مختبر الأداء الرقمي.');
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const videoMutation = useMutation({
    mutationFn: () =>
      performanceService.createVideoAnalysis({
        player_id: playerId,
        title: videoTitle.trim(),
        video_url: videoUrl.trim(),
        analysis_type: analysisType.trim() || 'biomechanics',
        coach_feedback: coachFeedback.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance', 'season-file', playerId] });
      setVideoTitle('');
      setVideoUrl('');
      setActiveForm('none');
      Alert.alert('تم الحفظ', 'تم تسجيل تحليل الفيديو الميكانيكي الحيوي.');
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  const file = seasonFileQuery.data;
  const jumpChart = (file?.tests ?? [])
    .filter((t) => typeof t.vertical_jump_cm === 'number')
    .slice(0, 10)
    .reverse()
    .map((t) => ({
      label: t.tested_at.slice(5, 10),
      value: t.vertical_jump_cm as number,
    }));

  return (
    <AppScreen
      refreshing={seasonFileQuery.isRefetching}
      onRefresh={() => seasonFileQuery.refetch()}
    >
      <PlayerTargetBanner />

      <View style={styles.actionBar}>
        <PrimaryButton
          title="حصة تدريبية"
          compact
          onPress={() => setActiveForm(activeForm === 'session' ? 'none' : 'session')}
          icon={<Plus size={14} color={colors.bgDeep} />}
          style={styles.barBtn}
        />
        <PrimaryButton
          title="اختبار أداء"
          variant="secondary"
          compact
          onPress={() => setActiveForm(activeForm === 'test' ? 'none' : 'test')}
          style={styles.barBtn}
        />
        <PrimaryButton
          title="مباراة"
          variant="secondary"
          compact
          onPress={() => setActiveForm(activeForm === 'match' ? 'none' : 'match')}
          style={styles.barBtn}
        />
        <PrimaryButton
          title="تحليل فيديو"
          variant="outline"
          compact
          onPress={() => setActiveForm(activeForm === 'video' ? 'none' : 'video')}
          style={styles.barBtn}
        />
      </View>

      {activeForm === 'session' ? (
        <GlassCard variant="gold" style={styles.cardGap}>
          <Text style={styles.formTitle}>تسجيل حصة تدريبية وحساب sRPE</Text>
          <AppInput label="نوع الحصة" value={sessionType} onChangeText={setSessionType} />
          <ChipSelector label="الشدة" options={INTENSITY_OPTIONS} value={intensity} onChange={setIntensity} />
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="المدة (دقيقة)" value={durationMin} onChangeText={setDurationMin} keyboardType="number-pad" ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="مجهود RPE (1-10)" value={rpe} onChangeText={setRpe} keyboardType="decimal-pad" ltr />
            </View>
          </View>
          <PrimaryButton title="تسجيل الحصة" loading={sessionMutation.isPending} onPress={() => sessionMutation.mutate()} />
        </GlassCard>
      ) : null}

      {activeForm === 'test' ? (
        <GlassCard variant="gold" style={styles.cardGap}>
          <Text style={styles.formTitle}>اختبار مختبر الأداء الرقمي</Text>
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="الوثب العمودي (سم)" value={verticalJump} onChangeText={setVerticalJump} keyboardType="decimal-pad" ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="مؤشر القوة" value={strengthScore} onChangeText={setStrengthScore} keyboardType="decimal-pad" ltr />
            </View>
          </View>
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="سرعة 10م (ث)" value={sprint10m} onChangeText={setSprint10m} keyboardType="decimal-pad" ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="سرعة 20م (ث)" value={sprint20m} onChangeText={setSprint20m} keyboardType="decimal-pad" ltr />
            </View>
          </View>
          <AppInput label="ملاحظات (اختياري)" value={testNotes} onChangeText={setTestNotes} />
          <PrimaryButton title="حفظ الاختبار" loading={testMutation.isPending} onPress={() => testMutation.mutate()} />
        </GlassCard>
      ) : null}

      {activeForm === 'match' ? (
        <GlassCard variant="gold" style={styles.cardGap}>
          <Text style={styles.formTitle}>تسجيل مباراة ودقائق اللعب</Text>
          <AppInput label="الفريق المنافس" value={opponent} onChangeText={setOpponent} placeholder="مثال: شباب بلوزداد" />
          <View style={styles.twoCol}>
            <View style={styles.half}>
              <AppInput label="المنافسة" value={competition} onChangeText={setCompetition} ltr />
            </View>
            <View style={styles.half}>
              <AppInput label="دقائق اللعب" value={minutesPlayed} onChangeText={setMinutesPlayed} keyboardType="number-pad" ltr />
            </View>
          </View>
          <View style={styles.switchRow}>
            <Switch value={isHome} onValueChange={setIsHome} trackColor={{ false: '#3F2730', true: colors.gold }} thumbColor={colors.textPrimary} />
            <Text style={styles.switchLabel}>مباراة داخل الديار (Home)؟</Text>
          </View>
          <PrimaryButton
            title="حفظ المباراة"
            loading={matchMutation.isPending}
            onPress={() => {
              if (!opponent.trim()) {
                Alert.alert('تنبيه', 'أدخل اسم الفريق المنافس');
                return;
              }
              matchMutation.mutate();
            }}
          />
        </GlassCard>
      ) : null}

      {activeForm === 'video' ? (
        <GlassCard variant="gold" style={styles.cardGap}>
          <Text style={styles.formTitle}>إضافة تحليل فيديو (الميكانيكا الحيوية)</Text>
          <AppInput label="عنوان التحليل" value={videoTitle} onChangeText={setVideoTitle} />
          <AppInput label="رابط الفيديو (URL)" value={videoUrl} onChangeText={setVideoUrl} placeholder="https://..." ltr />
          <AppInput label="نوع التحليل" value={analysisType} onChangeText={setAnalysisType} ltr />
          <AppInput label="توصيات المدرب" value={coachFeedback} onChangeText={setCoachFeedback} multiline />
          <PrimaryButton
            title="حفظ التحليل"
            loading={videoMutation.isPending}
            onPress={() => {
              if (!videoTitle.trim() || !videoUrl.trim()) {
                Alert.alert('تنبيه', 'العنوان ورابط الفيديو مطلوبان');
                return;
              }
              videoMutation.mutate();
            }}
          />
        </GlassCard>
      ) : null}

      <AppInput
        label="تصفية حسب معرف الموسم (اختياري)"
        value={seasonFilter}
        onChangeText={setSeasonFilter}
        placeholder="UUID الموسم (اتركه فارغاً للموسم الكامل)"
        ltr
      />

      <SectionHeader title="الملف الرقمي للموسم" />
      {seasonFileQuery.isLoading ? (
        <LoadingSkeleton count={3} />
      ) : seasonFileQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(seasonFileQuery.error)}
          onRetry={() => seasonFileQuery.refetch()}
        />
      ) : !file ? (
        <EmptyStateView
          title="لا توجد بيانات موسمية"
          message="ابدأ بتسجيل الحصص التدريبية واختبارات الأداء لبناء الملف الرقمي."
        />
      ) : (
        <>
          <GlassCard variant="hero" style={styles.cardGap}>
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.total_sessions}</Text>
                <Text style={styles.statLbl}>إجمالي الحصص</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{Math.round(file.weekly_average_load_au)}</Text>
                <Text style={styles.statLbl}>متوسط الحمل AU</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.acwr_ratio?.toFixed(2) ?? '—'}</Text>
                <Text style={styles.statLbl}>نسبة ACWR</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{Math.round(file.checkin_compliance_rate)}%</Text>
                <Text style={styles.statLbl}>الالتزام الصباحي</Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.latest_vertical_jump_cm ?? '—'}</Text>
                <Text style={styles.statLbl}>الوثب (سم)</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.best_sprint_10m_sec ?? '—'}</Text>
                <Text style={styles.statLbl}>أفضل 10م (ث)</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.best_sprint_20m_sec ?? '—'}</Text>
                <Text style={styles.statLbl}>أفضل 20م (ث)</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{file.latest_strength_score ?? '—'}</Text>
                <Text style={styles.statLbl}>مؤشر القوة</Text>
              </View>
            </View>
          </GlassCard>

          {jumpChart.length > 0 ? (
            <>
              <SectionHeader title="تطور الوثب العمودي (سم)" />
              <GlassCard>
                <TrendLineChart data={jumpChart} unit=" سم" />
              </GlassCard>
            </>
          ) : null}

          <SectionHeader title="سجل اختبارات الأداء" />
          {file.tests.length === 0 ? (
            <EmptyStateView title="لا توجد اختبارات مسجلة" message="أضف اختبار أداء من الشريط العلوي." />
          ) : (
            file.tests.map((test) => (
              <GlassCard key={test.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge label={formatDateAr(test.tested_at)} />
                  <View style={styles.iconRow}>
                    <Award size={16} color={colors.goldBright} />
                    <Text style={styles.cardTitle}>تقييم مختبري</Text>
                  </View>
                </View>
                <Text style={styles.subText}>
                  الوثب: {test.vertical_jump_cm ?? '—'} سم • 10م: {test.sprint_10m_sec ?? '—'} ث • 20م: {test.sprint_20m_sec ?? '—'} ث • القوة: {test.strength_score ?? '—'}
                </Text>
                {test.notes ? <Text style={styles.bodyText}>{test.notes}</Text> : null}
              </GlassCard>
            ))
          )}

          <SectionHeader title="تحليلات الفيديو" />
          {file.video_analyses.length === 0 ? (
            <EmptyStateView title="لا توجد تحليلات فيديو" message="أضف رابط تحليل ميكانيكي حيوي أو تكتيكي." />
          ) : (
            file.video_analyses.map((vid) => (
              <GlassCard key={vid.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge label={vid.analysis_type} />
                  <View style={styles.iconRow}>
                    <Film size={16} color={colors.goldBright} />
                    <Text style={styles.cardTitle}>{vid.title}</Text>
                  </View>
                </View>
                {vid.coach_feedback ? <Text style={styles.bodyText}>{vid.coach_feedback}</Text> : null}
                <TouchableOpacity onPress={() => Linking.openURL(vid.video_url)}>
                  <Text style={styles.linkText}>فتح رابط الفيديو: {vid.video_url}</Text>
                </TouchableOpacity>
              </GlassCard>
            ))
          )}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  actionBar: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  barBtn: {
    flexGrow: 1,
  },
  cardGap: { gap: spacing.sm },
  formTitle: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
    textAlign: 'right',
  },
  twoCol: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  half: { flex: 1 },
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
  statsGrid: {
    flexDirection: 'row-reverse',
    gap: spacing.xs,
  },
  statBox: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
  },
  statVal: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinBold,
    fontSize: 15,
  },
  statLbl: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 10,
    textAlign: 'center',
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    textAlign: 'right',
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  linkText: {
    color: colors.info,
    fontFamily: typography.fontLatinRegular,
    fontSize: 12,
    textAlign: 'left',
  },
});
