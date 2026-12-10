import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { recoveryService } from '@/api/services/recoveryService';
import { useAuthStore } from '@/store/authStore';
import { SessionIntensity } from '@/types/api';
import { SESSION_INTENSITY_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage, todayIsoDate } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

const INTENSITY_OPTIONS: { value: SessionIntensity; label: string }[] = (
  Object.keys(SESSION_INTENSITY_LABELS) as SessionIntensity[]
).map((k) => ({ value: k, label: SESSION_INTENSITY_LABELS[k] }));

export function DailyPrescriptionFormScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const [prescriptionDate, setPrescriptionDate] = useState(todayIsoDate());
  const [intensity, setIntensity] = useState<SessionIntensity>('high');
  const [isMatchDayPlusOne, setIsMatchDayPlusOne] = useState(false);
  const [coachNotes, setCoachNotes] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      recoveryService.generateDailyPrescription({
        player_id: playerId,
        prescription_date: prescriptionDate.trim() || todayIsoDate(),
        session_intensity: intensity,
        is_match_day_plus_one: isMatchDayPlusOne,
        coach_notes: coachNotes.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recovery', 'prescriptions', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert('تم التوليد', 'تم إنشاء وصفة الاستشفاء اليومية المخصصة بنجاح.');
      navigation.goBack();
    },
    onError: (err) => Alert.alert('خطأ', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen>
      <GlassCard style={styles.card}>
        <Text style={styles.title}>توليد وصفة الاستشفاء اليومية</Text>
        <AppInput
          label="تاريخ الوصفة (YYYY-MM-DD)"
          value={prescriptionDate}
          onChangeText={setPrescriptionDate}
          ltr
        />
        <ChipSelector
          label="شدة الحصة التدريبية"
          options={INTENSITY_OPTIONS}
          value={intensity}
          onChange={setIntensity}
        />
        <View style={styles.switchRow}>
          <Switch
            value={isMatchDayPlusOne}
            onValueChange={setIsMatchDayPlusOne}
            trackColor={{ false: '#3F2730', true: colors.gold }}
            thumbColor={colors.textPrimary}
          />
          <Text style={styles.switchLabel}>هل اليوم هو اليوم التالي للمباراة (MD+1)؟</Text>
        </View>
        <AppInput
          label="ملاحظات المدرب (اختياري)"
          value={coachNotes}
          onChangeText={setCoachNotes}
          multiline
          placeholder="تركيز خاص على العضلة الخلفية أو السوائل..."
        />
        <PrimaryButton
          title="توليد الوصفة"
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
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
});
