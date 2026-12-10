import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Droplets } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { nutritionService } from '@/api/services/nutritionService';
import { useAuthStore } from '@/store/authStore';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

const BEVERAGE_OPTIONS = [
  { value: 'water', label: 'ماء' },
  { value: 'isotonic', label: 'مشروب رياضي (Isotonic)' },
  { value: 'electrolyte_mix', label: 'أملاح ومعادن' },
  { value: 'recovery_shake', label: 'مخفوق استشفاء' },
];

export function HydrationLogScreen() {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';

  const [amountMl, setAmountMl] = useState('500');
  const [beverageType, setBeverageType] = useState('water');
  const [electrolytes, setElectrolytes] = useState(false);
  const [notes, setNotes] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      const ml = Number(amountMl);
      if (Number.isNaN(ml) || ml <= 0 || ml > 5000) {
        throw new Error('الكمية يجب أن تكون بين 1 و 5000 مل');
      }
      return nutritionService.logHydration({
        player_id: playerId || null,
        amount_ml: ml,
        beverage_type: beverageType,
        electrolytes_included: electrolytes,
        notes: notes.trim() || null,
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert('تم التسجيل', `تم تسجيل ${res.amount_ml} مل بنجاح.`);
      navigation.goBack();
    },
    onError: (err) => Alert.alert('تعذر التسجيل', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen>
      <GlassCard variant="hero" style={styles.hero}>
        <Droplets size={24} color={colors.info} />
        <Text style={styles.title}>تسجيل استهلاك السوائل</Text>
      </GlassCard>

      <GlassCard style={styles.card}>
        <AppInput
          label="الكمية (مل: 1 - 5000)"
          value={amountMl}
          onChangeText={setAmountMl}
          keyboardType="number-pad"
          ltr
        />
        <ChipSelector
          label="نوع المشروب"
          options={BEVERAGE_OPTIONS}
          value={beverageType}
          onChange={setBeverageType}
        />
        <View style={styles.switchRow}>
          <Switch
            value={electrolytes}
            onValueChange={setElectrolytes}
            trackColor={{ false: '#3F2730', true: colors.info }}
            thumbColor={colors.textPrimary}
          />
          <Text style={styles.switchLabel}>يتضمن أملاحاً وشوارد (Electrolytes)؟</Text>
        </View>
        <AppInput label="ملاحظات (اختياري)" value={notes} onChangeText={setNotes} />
        <PrimaryButton
          title="حفظ الترطيب"
          loading={mutation.isPending}
          onPress={() => mutation.mutate()}
        />
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 17,
  },
  card: { gap: spacing.md },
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
