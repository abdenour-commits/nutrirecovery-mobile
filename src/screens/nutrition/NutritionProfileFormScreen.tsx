import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { nutritionService } from '@/api/services/nutritionService';
import { useAuthStore } from '@/store/authStore';
import { AthleticGoal, FootballPosition, TrainingPhase } from '@/types/api';
import {
  ATHLETIC_GOAL_LABELS,
  POSITION_LABELS,
  TRAINING_PHASE_LABELS,
} from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

const POS_OPTIONS = (Object.keys(POSITION_LABELS) as FootballPosition[]).map((k) => ({
  value: k,
  label: k,
}));

const PHASE_OPTIONS = (Object.keys(TRAINING_PHASE_LABELS) as TrainingPhase[]).map((k) => ({
  value: k,
  label: TRAINING_PHASE_LABELS[k],
}));

const GOAL_OPTIONS = (Object.keys(ATHLETIC_GOAL_LABELS) as AthleticGoal[]).map((k) => ({
  value: k,
  label: ATHLETIC_GOAL_LABELS[k],
}));

export function NutritionProfileFormScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const existingQuery = useQuery({
    queryKey: ['nutrition', 'profile', playerId],
    queryFn: () => nutritionService.getProfile(playerId),
    enabled: Boolean(playerId),
    retry: false,
  });

  const [age, setAge] = useState('23');
  const [weightKg, setWeightKg] = useState('74');
  const [heightCm, setHeightCm] = useState('179');
  const [position, setPosition] = useState<FootballPosition>('CM');
  const [weeklySessions, setWeeklySessions] = useState('5');
  const [trainingPhase, setTrainingPhase] = useState<TrainingPhase>('in_season');
  const [athleticGoal, setAthleticGoal] = useState<AthleticGoal>('performance');
  const [dietaryHabits, setDietaryHabits] = useState('');
  const [foodPreferences, setFoodPreferences] = useState('');
  const [allergies, setAllergies] = useState('');

  useEffect(() => {
    const d = existingQuery.data;
    if (d) {
      setAge(String(d.age));
      setWeightKg(String(d.weight_kg));
      setHeightCm(String(d.height_cm));
      setPosition(d.position);
      setWeeklySessions(String(d.weekly_sessions));
      setTrainingPhase(d.training_phase);
      setAthleticGoal(d.athletic_goal);
      setDietaryHabits(d.dietary_habits ?? '');
      setFoodPreferences(d.food_preferences.join('، '));
      setAllergies(d.allergies.join('، '));
    }
  }, [existingQuery.data]);

  const parseCsv = (raw: string) =>
    raw
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const mutation = useMutation({
    mutationFn: () => {
      const a = Number(age);
      const w = Number(weightKg);
      const h = Number(heightCm);
      const ws = Number(weeklySessions);
      if (a < 12 || a > 60 || w <= 30 || w >= 200 || h <= 120 || h >= 230) {
        throw new Error('يرجى التحقق من القيم: العمر (12-60)، الوزن (31-199 كغ)، الطول (121-229 سم)');
      }
      return nutritionService.upsertProfile(playerId, {
        age: a,
        weight_kg: w,
        height_cm: h,
        position,
        weekly_sessions: Number.isNaN(ws) ? 5 : ws,
        training_phase: trainingPhase,
        athletic_goal: athleticGoal,
        dietary_habits: dietaryHabits.trim() || null,
        food_preferences: parseCsv(foodPreferences),
        allergies: parseCsv(allergies),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nutrition', 'profile', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert('تم الحفظ', 'تم حفظ الملف الغذائي وحساب الأهداف اليومية.');
      navigation.goBack();
    },
    onError: (err) => Alert.alert('تعذر الحفظ', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen>
      <GlassCard style={styles.card}>
        <Text style={styles.title}>إعداد الملف الغذائي للاعب</Text>
        <AppInput label="العمر (12 - 60)" value={age} onChangeText={setAge} keyboardType="number-pad" ltr />
        <AppInput label="الوزن (كغ)" value={weightKg} onChangeText={setWeightKg} keyboardType="decimal-pad" ltr />
        <AppInput label="الطول (سم)" value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" ltr />
        <AppInput label="الحصص الأسبوعية (0 - 21)" value={weeklySessions} onChangeText={setWeeklySessions} keyboardType="number-pad" ltr />
        <ChipSelector label="المركز في الملعب" options={POS_OPTIONS} value={position} onChange={setPosition} />
        <ChipSelector label="المرحلة التدريبية" options={PHASE_OPTIONS} value={trainingPhase} onChange={setTrainingPhase} />
        <ChipSelector label="الهدف الرياضي" options={GOAL_OPTIONS} value={athleticGoal} onChange={setAthleticGoal} />
        <AppInput label="العادات الغذائية (اختياري)" value={dietaryHabits} onChangeText={setDietaryHabits} multiline />
        <AppInput label="الأطعمة المفضلة (مفصولة بفاصلة)" value={foodPreferences} onChangeText={setFoodPreferences} />
        <AppInput label="الحساسية الغذائية (مفصولة بفاصلة)" value={allergies} onChangeText={setAllergies} />
        <PrimaryButton
          title="حفظ الملف الغذائي"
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
