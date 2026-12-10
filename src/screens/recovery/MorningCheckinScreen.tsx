import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Moon } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { StatusBadge } from '@/components/common/SectionHeader';
import { ReadinessRing } from '@/components/charts/ReadinessRing';
import { AppInput } from '@/components/forms/AppInput';
import { ScaleSelector } from '@/components/forms/ScaleSliderInput';
import { wellnessService } from '@/api/services/wellnessService';
import { useAuthStore } from '@/store/authStore';
import { CheckinWithAlertsResponse } from '@/types/api';
import { ALERT_SEVERITY_META, READINESS_STATUS_META } from '@/utils/arabicLabels';
import { extractApiErrorMessage, nowIsoTime, todayIsoDate } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

export function MorningCheckinScreen() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const [sleepHours, setSleepHours] = useState('7.5');
  const [sleepQuality, setSleepQuality] = useState(8);
  const [fatigueScore, setFatigueScore] = useState(3);
  const [domsScore, setDomsScore] = useState(3);
  const [hydrationScore, setHydrationScore] = useState(7);
  const [stressScore, setStressScore] = useState(3);
  const [moodNotes, setMoodNotes] = useState('');
  const [result, setResult] = useState<CheckinWithAlertsResponse | null>(null);

  const mutation = useMutation({
    mutationFn: () => {
      const hours = Number(sleepHours);
      if (Number.isNaN(hours) || hours < 0 || hours > 24) {
        throw new Error('ساعات النوم يجب أن تكون بين 0 و 24');
      }
      return wellnessService.submitDailyCheckin({
        player_id: playerId || null,
        checkin_date: todayIsoDate(),
        checkin_time: nowIsoTime(),
        sleep_hours: hours,
        sleep_quality: sleepQuality,
        fatigue_score: fatigueScore,
        doms_score: domsScore,
        hydration_score: hydrationScore,
        stress_score: stressScore,
        mood_notes: moodNotes.trim() || null,
      });
    },
    onSuccess: (res) => {
      setResult(res);
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      queryClient.invalidateQueries({ queryKey: ['wellness', 'checkins', playerId] });
      queryClient.invalidateQueries({ queryKey: ['wellness', 'alerts', playerId] });
    },
    onError: (err) => {
      Alert.alert('تعذر حفظ الفحص الصباحي', extractApiErrorMessage(err));
    },
  });

  if (result) {
    const statusMeta = READINESS_STATUS_META[result.checkin.readiness_status];
    return (
      <AppScreen>
        <GlassCard variant="hero" style={styles.resultCard}>
          <CheckCircle2 size={28} color={colors.success} />
          <Text style={styles.resultTitle}>تم حساب مؤشر الجاهزية الذكي</Text>
          <ReadinessRing
            score={result.checkin.readiness_score}
            status={result.checkin.readiness_status}
            size={140}
          />
          <StatusBadge label={statusMeta.label} color={statusMeta.color} bgColor={statusMeta.bg} />
          <Text style={styles.hintBox}>{result.coach_decision_hint}</Text>
        </GlassCard>

        {result.triggered_alert ? (
          <GlassCard style={styles.alertCard}>
            <View style={styles.rowBetween}>
              <StatusBadge
                label={ALERT_SEVERITY_META[result.triggered_alert.severity].label}
                color={ALERT_SEVERITY_META[result.triggered_alert.severity].color}
                bgColor={ALERT_SEVERITY_META[result.triggered_alert.severity].bg}
              />
              <View style={styles.iconRow}>
                <AlertTriangle size={18} color={colors.danger} />
                <Text style={styles.alertTitle}>تم تفعيل إنذار إجهاد مبكر</Text>
              </View>
            </View>
            <Text style={styles.bodyText}>{result.triggered_alert.recommended_action}</Text>
            <Text style={styles.subText}>
              الأسباب: {result.triggered_alert.trigger_reasons.join(' • ')}
            </Text>
          </GlassCard>
        ) : null}

        <PrimaryButton title="تسجيل فحص جديد" variant="outline" onPress={() => setResult(null)} />
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <GlassCard variant="hero" style={styles.introCard}>
        <View style={styles.iconRow}>
          <Moon size={20} color={colors.goldBright} />
          <Text style={styles.introTitle}>الفحص الصباحي اليومي (08:00)</Text>
        </View>
        <Text style={styles.introSub}>
          يتم حساب درجة الجاهزية الذكية تلقائياً وتفعيل تنبيهات الإجهاد المبكر عند الحاجة.
        </Text>
      </GlassCard>

      <GlassCard style={styles.formCard}>
        <AppInput
          label="عدد ساعات النوم (0 - 24)"
          value={sleepHours}
          onChangeText={setSleepHours}
          keyboardType="decimal-pad"
          placeholder="7.5"
          ltr
        />

        <ScaleSelector
          label="جودة النوم"
          hint="1 = نوم متقطع وضعيف، 10 = نوم عميق ومريح"
          value={sleepQuality}
          onChange={setSleepQuality}
        />

        <ScaleSelector
          label="مستوى الإرهاق العام"
          hint="1 = نشيط جداً، 10 = إرهاق شديد"
          value={fatigueScore}
          onChange={setFatigueScore}
          invertColor
        />

        <ScaleSelector
          label="ألم العضلات المتأخر (DOMS)"
          hint="1 = بدون ألم، 10 = ألم عضلي حاد"
          value={domsScore}
          onChange={setDomsScore}
          invertColor
        />

        <ScaleSelector
          label="مستوى الترطيب الذاتي"
          hint="1 = جفاف، 10 = ترطيب ممتاز"
          value={hydrationScore}
          onChange={setHydrationScore}
        />

        <ScaleSelector
          label="التوتر والضغط النفسي"
          hint="1 = هادئ، 10 = توتر عالٍ"
          value={stressScore}
          onChange={setStressScore}
          invertColor
        />

        <AppInput
          label="ملاحظات المزاج والحالة البدنية (اختياري)"
          value={moodNotes}
          onChangeText={setMoodNotes}
          placeholder="كيف تشعر اليوم؟"
          multiline
        />

        <PrimaryButton
          title="إرسال الفحص وحساب الجاهزية"
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  introCard: {
    gap: spacing.xs,
  },
  iconRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  introTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
  },
  introSub: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'right',
  },
  formCard: {
    gap: spacing.lg,
  },
  resultCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  resultTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 18,
    textAlign: 'center',
  },
  hintBox: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicMedium,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  alertCard: {
    gap: spacing.sm,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alertTitle: {
    color: colors.danger,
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
