import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { nutritionService } from '@/api/services/nutritionService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { SessionIntensity } from '@/types/api';
import { SESSION_INTENSITY_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage, todayIsoDate } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

const INTENSITY_OPTIONS = (Object.keys(SESSION_INTENSITY_LABELS) as SessionIntensity[]).map((k) => ({
  value: k,
  label: SESSION_INTENSITY_LABELS[k],
}));

export function NutritionPlanFormScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'NutritionPlanForm'>>();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const existing = route.params?.existingPlan;
  const isCoachEdit = Boolean(existing);

  // Generate mode fields
  const [planDate, setPlanDate] = useState(existing?.plan_date ?? todayIsoDate());
  const [sessionType, setSessionType] = useState<SessionIntensity>(
    existing?.session_type ?? 'moderate'
  );
  const [sessionTime, setSessionTime] = useState('');
  const [matchTime, setMatchTime] = useState('');
  const [coachNotes, setCoachNotes] = useState(existing?.coach_notes ?? '');

  // Coach edit mode fields
  const [calories, setCalories] = useState(String(existing?.total_calories ?? 2800));
  const [carbs, setCarbs] = useState(String(existing?.carbs_g ?? 380));
  const [protein, setProtein] = useState(String(existing?.protein_g ?? 150));
  const [fat, setFat] = useState(String(existing?.fat_g ?? 75));
  const [hydrationMl, setHydrationMl] = useState(String(existing?.hydration_target_ml ?? 3200));

  const mutation = useMutation({
    mutationFn: () => {
      if (isCoachEdit && existing) {
        return nutritionService.coachUpdatePlan(existing.id, {
          total_calories: Number(calories),
          carbs_g: Number(carbs),
          protein_g: Number(protein),
          fat_g: Number(fat),
          hydration_target_ml: Number(hydrationMl),
          coach_notes: coachNotes.trim() || null,
        });
      }
      return nutritionService.generatePlan({
        player_id: playerId,
        plan_date: planDate.trim() || todayIsoDate(),
        session_type: sessionType,
        session_time: sessionTime.trim() || null,
        match_time: matchTime.trim() || null,
        coach_notes: coachNotes.trim() || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition', 'plans', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert(
        'تم بنجاح',
        isCoachEdit ? 'تم تحديث الخطة الغذائية من قبل المدرب.' : 'تم توليد الخطة الغذائية للحصة.'
      );
      navigation.goBack();
    },
    onError: (err) => Alert.alert('تعذر التنفيذ', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen>
      <GlassCard style={styles.card}>
        <Text style={styles.title}>
          {isCoachEdit ? 'تعديل خطة التغذية (المدرب / الأخصائي)' : 'المساعد الغذائي حسب الحصة'}
        </Text>

        {isCoachEdit ? (
          <>
            <AppInput label="إجمالي السعرات (1200 - 7000)" value={calories} onChangeText={setCalories} keyboardType="number-pad" ltr />
            <AppInput label="الكربوهيدرات (جم)" value={carbs} onChangeText={setCarbs} keyboardType="number-pad" ltr />
            <AppInput label="البروتين (جم)" value={protein} onChangeText={setProtein} keyboardType="number-pad" ltr />
            <AppInput label="الدهون (جم)" value={fat} onChangeText={setFat} keyboardType="number-pad" ltr />
            <AppInput label="هدف الترطيب (مل)" value={hydrationMl} onChangeText={setHydrationMl} keyboardType="number-pad" ltr />
          </>
        ) : (
          <>
            <AppInput label="تاريخ الخطة (YYYY-MM-DD)" value={planDate} onChangeText={setPlanDate} ltr />
            <ChipSelector label="نوع الحصة" options={INTENSITY_OPTIONS} value={sessionType} onChange={setSessionType} />
            <AppInput
              label="وقت الحصة (ISO DateTime اختياري)"
              value={sessionTime}
              onChangeText={setSessionTime}
              placeholder="2026-12-10T17:00:00Z"
              ltr
            />
            <AppInput
              label="وقت المباراة (ISO DateTime اختياري)"
              value={matchTime}
              onChangeText={setMatchTime}
              placeholder="2026-12-12T20:00:00Z"
              ltr
            />
          </>
        )}

        <AppInput
          label="ملاحظات المدرب (اختياري)"
          value={coachNotes}
          onChangeText={setCoachNotes}
          multiline
        />

        <PrimaryButton
          title={isCoachEdit ? 'حفظ تعديلات المدرب' : 'توليد الخطة الغذائية'}
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
    textAlign: 'right',
  },
});
