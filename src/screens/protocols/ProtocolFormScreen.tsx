import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { recoveryService } from '@/api/services/recoveryService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { ProtocolCategory } from '@/types/api';
import { PROTOCOL_CATEGORY_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

const CATEGORY_OPTIONS: { value: ProtocolCategory; label: string }[] = (
  Object.keys(PROTOCOL_CATEGORY_LABELS) as ProtocolCategory[]
).map((k) => ({ value: k, label: PROTOCOL_CATEGORY_LABELS[k] }));

export function ProtocolFormScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'ProtocolForm'>>();
  const queryClient = useQueryClient();
  const selectedTeamId = useAuthStore((s) => s.selectedTeamId);

  const existing = route.params?.protocol;
  const isEditing = Boolean(existing);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [titleAr, setTitleAr] = useState(existing?.title_ar ?? '');
  const [category, setCategory] = useState<ProtocolCategory>(existing?.category ?? 'post_match');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [durationMinutes, setDurationMinutes] = useState(
    String(existing?.duration_minutes ?? 30)
  );
  const [modalitiesText, setModalitiesText] = useState(
    existing?.modalities.join('، ') ?? 'العلاج بالتبريد، التمدد الخفيف'
  );
  const [stepsText, setStepsText] = useState(existing?.steps.join('\n') ?? '');
  const [hydrationAdvice, setHydrationAdvice] = useState(existing?.hydration_advice ?? '');
  const [nutritionAdvice, setNutritionAdvice] = useState(existing?.nutrition_advice ?? '');
  const [sleepAdvice, setSleepAdvice] = useState(existing?.sleep_advice ?? '');
  const [contraindicationsText, setContraindicationsText] = useState(
    existing?.contraindications.join('\n') ?? ''
  );

  const parseList = (raw: string) =>
    raw
      .split(/[\n،,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const mutation = useMutation({
    mutationFn: () => {
      const dur = Number(durationMinutes);
      if (Number.isNaN(dur) || dur < 5 || dur > 180) {
        throw new Error('المدة يجب أن تكون بين 5 و 180 دقيقة');
      }
      if (isEditing && existing) {
        return recoveryService.updateProtocol(existing.id, {
          title: title.trim() || null,
          description: description.trim() || null,
          duration_minutes: dur,
          modalities: parseList(modalitiesText),
          steps: parseList(stepsText),
          hydration_advice: hydrationAdvice.trim() || null,
          nutrition_advice: nutritionAdvice.trim() || null,
          sleep_advice: sleepAdvice.trim() || null,
          contraindications: parseList(contraindicationsText),
        });
      }
      return recoveryService.createProtocol({
        title: title.trim(),
        title_ar: titleAr.trim() || null,
        category,
        description: description.trim(),
        duration_minutes: dur,
        modalities: parseList(modalitiesText),
        steps: parseList(stepsText),
        hydration_advice: hydrationAdvice.trim() || null,
        nutrition_advice: nutritionAdvice.trim() || null,
        sleep_advice: sleepAdvice.trim() || null,
        contraindications: parseList(contraindicationsText),
        team_id: selectedTeamId ?? null,
        is_template: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recovery', 'protocols'] });
      Alert.alert('تم الحفظ', isEditing ? 'تم تحديث البروتوكول.' : 'تم إنشاء البروتوكول بنجاح.');
      navigation.goBack();
    },
    onError: (err) => Alert.alert('تعذر الحفظ', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen>
      <GlassCard style={styles.card}>
        <Text style={styles.header}>
          {isEditing ? 'تعديل بروتوكول الاستشفاء' : 'إنشاء بروتوكول استشفاء مخصص'}
        </Text>

        <AppInput label="عنوان البروتوكول (EN/Title)" value={title} onChangeText={setTitle} />
        {!isEditing ? (
          <>
            <AppInput label="العنوان بالعربية (اختياري)" value={titleAr} onChangeText={setTitleAr} />
            <ChipSelector
              label="تصنيف البروتوكول"
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={setCategory}
            />
          </>
        ) : null}

        <AppInput
          label="وصف البروتوكول"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <AppInput
          label="المدة بالدقائق (5 - 180)"
          value={durationMinutes}
          onChangeText={setDurationMinutes}
          keyboardType="number-pad"
          ltr
        />

        <AppInput
          label="الوسائل العلاجية (مفصولة بفاصلة أو سطر)"
          value={modalitiesText}
          onChangeText={setModalitiesText}
        />

        <AppInput
          label="خطوات التنفيذ (سطر لكل خطوة)"
          value={stepsText}
          onChangeText={setStepsText}
          multiline
        />

        <AppInput label="توصية الترطيب" value={hydrationAdvice} onChangeText={setHydrationAdvice} />
        <AppInput label="توصية التغذية" value={nutritionAdvice} onChangeText={setNutritionAdvice} />
        <AppInput label="توصية النوم" value={sleepAdvice} onChangeText={setSleepAdvice} />

        <AppInput
          label="موانع الاستخدام (اختياري)"
          value={contraindicationsText}
          onChangeText={setContraindicationsText}
          multiline
        />

        <PrimaryButton
          title={isEditing ? 'حفظ التعديلات' : 'إنشاء البروتوكول'}
          loading={mutation.isPending}
          onPress={() => {
            if (title.trim().length < 3 || !description.trim()) {
              Alert.alert('تنبيه', 'العنوان (3 أحرف على الأقل) والوصف مطلوبان');
              return;
            }
            mutation.mutate();
          }}
        />
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
    textAlign: 'right',
  },
});
