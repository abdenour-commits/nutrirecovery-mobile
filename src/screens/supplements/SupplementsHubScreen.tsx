import React, { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Calculator, ClipboardCheck, Pill, Plus } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PlayerTargetBanner } from '@/components/common/PlayerTargetBanner';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { supplementsService } from '@/api/services/supplementsService';
import { useAuthStore } from '@/store/authStore';
import {
  AthleticGoal,
  SmartDosageTimeResponse,
  SupplementAssessmentRead,
  SupplementRead,
} from '@/types/api';
import {
  ALERT_SEVERITY_META,
  ATHLETIC_GOAL_LABELS,
  EVIDENCE_GRADE_LABELS,
} from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type SupplementSection = 'catalog' | 'dosage' | 'assessment' | 'plans';

const GOAL_OPTIONS = (Object.keys(ATHLETIC_GOAL_LABELS) as AthleticGoal[]).map((k) => ({
  value: k,
  label: ATHLETIC_GOAL_LABELS[k],
}));

export function SupplementsHubScreen() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);
  const selectedPlayerId = useAuthStore((s) => s.selectedPlayerId);
  const playerId = selectedPlayerId ?? profile?.id ?? '';
  const canAssign =
    profile?.role === 'coach' || profile?.role === 'specialist' || profile?.role === 'admin';

  const [section, setSection] = useState<SupplementSection>('catalog');
  const [mvpOnly, setMvpOnly] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>('creatine-monohydrate');

  // Smart Dosage Time Engine state
  const [dosageSlug, setDosageSlug] = useState('creatine-monohydrate');
  const [weightKg, setWeightKg] = useState('74');
  const [trainingTime, setTrainingTime] = useState('17:00');
  const [matchTime, setMatchTime] = useState('');
  const [sleepTime, setSleepTime] = useState('23:00');
  const [includeLoading, setIncludeLoading] = useState(false);
  const [dosageResult, setDosageResult] = useState<SmartDosageTimeResponse | null>(null);

  // Assessment state
  const [assessAge, setAssessAge] = useState('23');
  const [assessWeight, setAssessWeight] = useState('74');
  const [weeklyHours, setWeeklyHours] = useState('12');
  const [assessGoal, setAssessGoal] = useState<AthleticGoal>('performance');
  const [allergies, setAllergies] = useState('');
  const [medications, setMedications] = useState('');
  const [conditions, setConditions] = useState('');
  const [vitaminD, setVitaminD] = useState('');
  const [ferritin, setFerritin] = useState('');
  const [assessmentResult, setAssessmentResult] = useState<SupplementAssessmentRead | null>(null);

  // Assign Plan state (Coach/Specialist)
  const [assignSupplementId, setAssignSupplementId] = useState('');
  const [assignDose, setAssignDose] = useState('5g يومياً');
  const [assignMethod, setAssignMethod] = useState('يُذوّب في 250 مل ماء بعد التمرين');
  const [assignDurationWeeks, setAssignDurationWeeks] = useState('8');

  const supplementsQuery = useQuery({
    queryKey: ['supplements', 'list', mvpOnly],
    queryFn: () => supplementsService.listSupplements(mvpOnly),
  });

  const interactionsQuery = useQuery({
    queryKey: ['supplements', 'interactions', selectedSlug],
    queryFn: () => supplementsService.listSupplementInteractions(selectedSlug),
    enabled: Boolean(selectedSlug) && section === 'catalog',
  });

  const playerPlansQuery = useQuery({
    queryKey: ['supplements', 'plans', playerId],
    queryFn: () => supplementsService.listPlayerPlans(playerId),
    enabled: Boolean(playerId) && section === 'plans',
  });

  const dosageMutation = useMutation({
    mutationFn: () =>
      supplementsService.runSmartDosageTime({
        supplement_slug: dosageSlug.trim(),
        weight_kg: Number(weightKg),
        training_time: trainingTime.trim() || null,
        match_time: matchTime.trim() || null,
        sleep_time: sleepTime.trim() || '23:00',
        include_loading_phase: includeLoading,
      }),
    onSuccess: (res) => setDosageResult(res),
    onError: (err) => Alert.alert('تعذر الحساب', extractApiErrorMessage(err)),
  });

  const parseCsv = (raw: string) =>
    raw
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const assessmentMutation = useMutation({
    mutationFn: () => {
      const bloodTests: Record<string, number> = {};
      if (vitaminD.trim() && !Number.isNaN(Number(vitaminD))) {
        bloodTests.vitamin_d_ng_ml = Number(vitaminD);
      }
      if (ferritin.trim() && !Number.isNaN(Number(ferritin))) {
        bloodTests.ferritin_ng_ml = Number(ferritin);
      }
      return supplementsService.createAssessment({
        player_id: playerId,
        age: Number(assessAge),
        weight_kg: Number(assessWeight),
        sport_type: 'football',
        weekly_training_volume_hours: Number(weeklyHours),
        athletic_goal: assessGoal,
        allergies: parseCsv(allergies),
        medications: parseCsv(medications),
        health_conditions: parseCsv(conditions),
        blood_tests: bloodTests,
        training_time: trainingTime.trim() || '17:00',
        sleep_time: sleepTime.trim() || '23:00',
      });
    },
    onSuccess: (res) => setAssessmentResult(res),
    onError: (err) => Alert.alert('تعذر التقييم', extractApiErrorMessage(err)),
  });

  const assignPlanMutation = useMutation({
    mutationFn: () =>
      supplementsService.assignPlayerPlan({
        player_id: playerId,
        supplement_id: assignSupplementId.trim(),
        assessment_id: assessmentResult?.id ?? null,
        calculated_dose: assignDose.trim(),
        administration_method: assignMethod.trim(),
        duration_weeks: Number(assignDurationWeeks) || 8,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supplements', 'plans', playerId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'player', playerId] });
      Alert.alert('تم الإسناد', 'تمت إضافة خطة المكمل إلى اللاعب بنجاح.');
    },
    onError: (err) => Alert.alert('تعذر الإسناد', extractApiErrorMessage(err)),
  });

  return (
    <AppScreen
      refreshing={supplementsQuery.isRefetching || playerPlansQuery.isRefetching}
      onRefresh={() => {
        supplementsQuery.refetch();
        if (section === 'plans') playerPlansQuery.refetch();
      }}
    >
      <PlayerTargetBanner />

      <View style={styles.segmentRow}>
        {(
          [
            { key: 'catalog', label: 'الموسوعة' },
            { key: 'dosage', label: 'الجرعة الذكية' },
            { key: 'assessment', label: 'تقييم الحاجة' },
            { key: 'plans', label: 'خطط اللاعب' },
          ] as { key: SupplementSection; label: string }[]
        ).map((tab) => {
          const active = section === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setSection(tab.key)}
              style={[styles.segBtn, active && styles.segActive]}
            >
              <Text style={[styles.segText, active && styles.segTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {section === 'catalog' ? (
        <>
          <GlassCard style={styles.switchCard}>
            <Switch
              value={mvpOnly}
              onValueChange={setMvpOnly}
              trackColor={{ false: '#3F2730', true: colors.gold }}
              thumbColor={colors.textPrimary}
            />
            <Text style={styles.switchText}>عرض المكملات الأساسية فقط (Whey, Creatine, Omega-3, Mg)</Text>
          </GlassCard>

          {supplementsQuery.isLoading ? (
            <LoadingSkeleton count={3} />
          ) : supplementsQuery.isError ? (
            <ErrorStateView
              message={extractApiErrorMessage(supplementsQuery.error)}
              onRetry={() => supplementsQuery.refetch()}
            />
          ) : !supplementsQuery.data?.length ? (
            <EmptyStateView title="لا توجد مكملات" message="لم يتم العثور على مكملات مسجلة." />
          ) : (
            supplementsQuery.data.map((sup: SupplementRead) => {
              const isSelected = sup.slug === selectedSlug;
              return (
                <TouchableOpacity
                  key={sup.id}
                  onPress={() => {
                    setSelectedSlug(sup.slug);
                    setDosageSlug(sup.slug);
                    setAssignSupplementId(sup.id);
                  }}
                  activeOpacity={0.85}
                >
                  <GlassCard variant={isSelected ? 'gold' : 'default'} style={styles.cardGap}>
                    <View style={styles.rowBetween}>
                      <StatusBadge label={EVIDENCE_GRADE_LABELS[sup.evidence_grade]} />
                      <View style={styles.iconRow}>
                        <Pill size={16} color={colors.goldBright} />
                        <Text style={styles.cardTitle}>{sup.name_ar || sup.name}</Text>
                      </View>
                    </View>
                    <Text style={styles.bodyText}>{sup.standard_dose_description}</Text>
                    <Text style={styles.subText}>
                      التوقيت: {sup.default_timing} • الصيغة: {sup.suggested_dose_formula}
                    </Text>
                    {isSelected ? (
                      <View style={styles.interactionsBox}>
                        <Text style={styles.interTitle}>التفاعلات الدوائية والحالات الصحية:</Text>
                        {interactionsQuery.isLoading ? (
                          <Text style={styles.subText}>جاري التحقق من التفاعلات...</Text>
                        ) : !interactionsQuery.data?.length ? (
                          <Text style={styles.subText}>لا توجد تفاعلات مسجلة لهذا المكمل.</Text>
                        ) : (
                          interactionsQuery.data.map((inter) => {
                            const sev = ALERT_SEVERITY_META[inter.severity];
                            return (
                              <View key={inter.id} style={styles.interRow}>
                                <StatusBadge label={sev.label} color={sev.color} bgColor={sev.bg} />
                                <View style={styles.alignRight}>
                                  <Text style={styles.interName}>
                                    {inter.interacts_with} ({inter.interaction_type})
                                  </Text>
                                  <Text style={styles.subText}>{inter.clinical_note}</Text>
                                </View>
                              </View>
                            );
                          })
                        )}
                      </View>
                    ) : null}
                  </GlassCard>
                </TouchableOpacity>
              );
            })
          )}
        </>
      ) : null}

      {section === 'dosage' ? (
        <>
          <GlassCard style={styles.cardGap}>
            <View style={styles.iconRow}>
              <Calculator size={18} color={colors.goldBright} />
              <Text style={styles.cardTitle}>محرك الجرعة والتوقيت الذكي</Text>
            </View>
            <AppInput label="معرف المكمل (slug)" value={dosageSlug} onChangeText={setDosageSlug} ltr />
            <AppInput label="وزن اللاعب (كغ)" value={weightKg} onChangeText={setWeightKg} keyboardType="decimal-pad" ltr />
            <View style={styles.twoCol}>
              <View style={styles.half}>
                <AppInput label="وقت التدريب (HH:MM)" value={trainingTime} onChangeText={setTrainingTime} ltr />
              </View>
              <View style={styles.half}>
                <AppInput label="وقت النوم (HH:MM)" value={sleepTime} onChangeText={setSleepTime} ltr />
              </View>
            </View>
            <AppInput label="وقت المباراة (HH:MM اختياري)" value={matchTime} onChangeText={setMatchTime} ltr />
            <View style={styles.switchCard}>
              <Switch
                value={includeLoading}
                onValueChange={setIncludeLoading}
                trackColor={{ false: '#3F2730', true: colors.gold }}
                thumbColor={colors.textPrimary}
              />
              <Text style={styles.switchText}>تضمين مرحلة التحميل (Loading Phase)؟</Text>
            </View>
            <PrimaryButton
              title="حساب الجرعة والتوقيت الأمثل"
              loading={dosageMutation.isPending}
              onPress={() => dosageMutation.mutate()}
            />
          </GlassCard>

          {dosageResult ? (
            <GlassCard variant="hero" style={styles.cardGap}>
              <View style={styles.rowBetween}>
                <StatusBadge label={EVIDENCE_GRADE_LABELS[dosageResult.evidence_grade]} />
                <Text style={styles.cardTitle}>{dosageResult.supplement_name}</Text>
              </View>
              <Text style={styles.goldHighlight}>الجرعة المقترحة: {dosageResult.suggested_dose}</Text>
              <Text style={styles.bodyText}>{dosageResult.administration_method}</Text>
              {dosageResult.loading_protocol ? (
                <Text style={styles.subText}>بروتوكول التحميل: {dosageResult.loading_protocol}</Text>
              ) : null}
              <Text style={styles.subText}>المدة المدروسة: {dosageResult.studied_duration}</Text>
              {dosageResult.scheduled_times.map((slot, i) => (
                <Text key={i} style={styles.bodyText}>
                  • {Object.entries(slot).map(([k, v]) => `${k}: ${v}`).join(' | ')}
                </Text>
              ))}
            </GlassCard>
          ) : null}
        </>
      ) : null}

      {section === 'assessment' ? (
        <>
          <GlassCard style={styles.cardGap}>
            <View style={styles.iconRow}>
              <ClipboardCheck size={18} color={colors.goldBright} />
              <Text style={styles.cardTitle}>تقييم الحاجة والتعارضات الدوائية</Text>
            </View>
            <View style={styles.twoCol}>
              <View style={styles.half}>
                <AppInput label="العمر" value={assessAge} onChangeText={setAssessAge} keyboardType="number-pad" ltr />
              </View>
              <View style={styles.half}>
                <AppInput label="الوزن (كغ)" value={assessWeight} onChangeText={setAssessWeight} keyboardType="decimal-pad" ltr />
              </View>
            </View>
            <AppInput label="ساعات التدريب الأسبوعية" value={weeklyHours} onChangeText={setWeeklyHours} keyboardType="decimal-pad" ltr />
            <ChipSelector label="الهدف الرياضي" options={GOAL_OPTIONS} value={assessGoal} onChange={setAssessGoal} />
            <AppInput label="الحساسية (مثال: cow_milk_allergy)" value={allergies} onChangeText={setAllergies} ltr />
            <AppInput label="الأدوية الحالية (مثال: nsaids, anticoagulants)" value={medications} onChangeText={setMedications} ltr />
            <AppInput label="الحالات الصحية (اختياري)" value={conditions} onChangeText={setConditions} />
            <View style={styles.twoCol}>
              <View style={styles.half}>
                <AppInput label="فيتامين D (ng/mL)" value={vitaminD} onChangeText={setVitaminD} keyboardType="decimal-pad" ltr />
              </View>
              <View style={styles.half}>
                <AppInput label="الفيريتين (ng/mL)" value={ferritin} onChangeText={setFerritin} keyboardType="decimal-pad" ltr />
              </View>
            </View>
            <PrimaryButton
              title="تشغيل التقييم وفحص التفاعلات"
              loading={assessmentMutation.isPending}
              onPress={() => assessmentMutation.mutate()}
            />
          </GlassCard>

          {assessmentResult ? (
            <GlassCard variant="hero" style={styles.cardGap}>
              <View style={styles.rowBetween}>
                <StatusBadge
                  label={
                    assessmentResult.requires_specialist_review
                      ? 'يتطلب مراجعة أخصائي'
                      : 'لا توجد محاذير حرجة'
                  }
                  color={assessmentResult.requires_specialist_review ? colors.danger : colors.success}
                  bgColor={
                    assessmentResult.requires_specialist_review ? colors.dangerBg : colors.successBg
                  }
                />
                <Text style={styles.cardTitle}>نتائج التقييم</Text>
              </View>
              {assessmentResult.interactions_detected.length > 0 ? (
                <View style={styles.warnBox}>
                  <AlertTriangle size={16} color={colors.danger} />
                  <Text style={styles.bodyText}>
                    تفاعلات مرصودة: {assessmentResult.interactions_detected.length}
                  </Text>
                </View>
              ) : null}
              {assessmentResult.recommended_supplements.map((rec, idx) => (
                <Text key={idx} style={styles.bodyText}>
                  • {String(rec.name ?? rec.slug ?? JSON.stringify(rec))}
                </Text>
              ))}
            </GlassCard>
          ) : null}
        </>
      ) : null}

      {section === 'plans' ? (
        <>
          {canAssign ? (
            <GlassCard style={styles.cardGap}>
              <View style={styles.iconRow}>
                <Plus size={16} color={colors.goldBright} />
                <Text style={styles.cardTitle}>إسناد خطة مكمل للاعب</Text>
              </View>
              <AppInput
                label="معرف المكمل (Supplement UUID — اختر من الموسوعة أو ألصقه)"
                value={assignSupplementId}
                onChangeText={setAssignSupplementId}
                ltr
              />
              <AppInput label="الجرعة المحسوبة" value={assignDose} onChangeText={setAssignDose} />
              <AppInput label="طريقة التناول" value={assignMethod} onChangeText={setAssignMethod} />
              <AppInput label="المدة (أسابيع)" value={assignDurationWeeks} onChangeText={setAssignDurationWeeks} keyboardType="number-pad" ltr />
              <PrimaryButton
                title="إسناد الخطة للاعب"
                loading={assignPlanMutation.isPending}
                onPress={() => {
                  if (!assignSupplementId.trim()) {
                    Alert.alert('تنبيه', 'اختر مكملاً من تبويب الموسوعة أو أدخل UUID المكمل.');
                    return;
                  }
                  assignPlanMutation.mutate();
                }}
              />
            </GlassCard>
          ) : null}

          <SectionHeader title="خطط المكملات النشطة للاعب" />
          {playerPlansQuery.isLoading ? (
            <LoadingSkeleton count={2} />
          ) : playerPlansQuery.isError ? (
            <ErrorStateView
              message={extractApiErrorMessage(playerPlansQuery.error)}
              onRetry={() => playerPlansQuery.refetch()}
            />
          ) : !playerPlansQuery.data?.length ? (
            <EmptyStateView
              title="لا توجد خطط مكملات نشطة"
              message="لم تُسند خطط مكملات لهذا اللاعب بعد."
            />
          ) : (
            playerPlansQuery.data.map((plan) => (
              <GlassCard key={plan.id} style={styles.cardGap}>
                <View style={styles.rowBetween}>
                  <StatusBadge
                    label={plan.is_active ? 'نشط' : 'منتهي'}
                    color={plan.is_active ? colors.success : colors.textSecondary}
                    bgColor={plan.is_active ? colors.successBg : colors.surfaceGlassStrong}
                  />
                  <Text style={styles.cardTitle}>{plan.calculated_dose}</Text>
                </View>
                <Text style={styles.bodyText}>{plan.administration_method}</Text>
                <Text style={styles.subText}>
                  المدة: {plan.duration_weeks ?? '—'} أسابيع • مرحلة تحميل:{' '}
                  {plan.loading_phase_active ? 'نعم' : 'لا'}
                </Text>
              </GlassCard>
            ))
          )}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: 'row-reverse',
    backgroundColor: colors.surfaceGlass,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 4,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  segActive: {
    backgroundColor: colors.goldBright,
  },
  segText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 11,
  },
  segTextActive: {
    color: colors.bgDeep,
    fontFamily: typography.fontArabicBold,
  },
  switchCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  switchText: {
    flex: 1,
    color: colors.textMuted,
    fontFamily: typography.fontArabicMedium,
    fontSize: 12,
    textAlign: 'right',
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
    textAlign: 'right',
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
  interactionsBox: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
    gap: spacing.sm,
  },
  interTitle: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 12,
    textAlign: 'right',
  },
  interRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  alignRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  interName: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 12,
  },
  twoCol: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  goldHighlight: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 15,
    textAlign: 'right',
  },
  warnBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
});
