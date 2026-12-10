import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { Clock, Plus, Sparkles } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { EmptyStateView, ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { recoveryService } from '@/api/services/recoveryService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { ProtocolCategory } from '@/types/api';
import { PROTOCOL_CATEGORY_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';

type FilterCategory = 'all' | ProtocolCategory;

const FILTER_OPTIONS: { value: FilterCategory; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: 'high_intensity_session', label: PROTOCOL_CATEGORY_LABELS.high_intensity_session },
  { value: 'post_match', label: PROTOCOL_CATEGORY_LABELS.post_match },
  { value: 'strength_training', label: PROTOCOL_CATEGORY_LABELS.strength_training },
  { value: 'endurance_training', label: PROTOCOL_CATEGORY_LABELS.endurance_training },
  { value: 'high_fatigue', label: PROTOCOL_CATEGORY_LABELS.high_fatigue },
];

export function ProtocolsListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const profile = useAuthStore((s) => s.profile);
  const [category, setCategory] = useState<FilterCategory>('all');

  const canManage = profile?.role === 'coach' || profile?.role === 'specialist' || profile?.role === 'admin';

  const protocolsQuery = useQuery({
    queryKey: ['recovery', 'protocols', category],
    queryFn: () => recoveryService.listProtocols(category === 'all' ? null : category),
  });

  return (
    <AppScreen
      refreshing={protocolsQuery.isRefetching}
      onRefresh={() => protocolsQuery.refetch()}
    >
      <SectionHeader
        title="بروتوكولات الاستشفاء العضلي"
        subtitle="مكتبة البروتوكولات العلمية المخصصة لكرة القدم"
      />

      {canManage ? (
        <PrimaryButton
          title="إنشاء بروتوكول مخصص جديد"
          compact
          onPress={() => navigation.navigate('ProtocolForm')}
          icon={<Plus size={15} color={colors.bgDeep} />}
        />
      ) : null}

      <ChipSelector
        options={FILTER_OPTIONS}
        value={category}
        onChange={setCategory}
        wrap={false}
      />

      {protocolsQuery.isLoading ? (
        <LoadingSkeleton count={3} />
      ) : protocolsQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(protocolsQuery.error)}
          onRetry={() => protocolsQuery.refetch()}
        />
      ) : !protocolsQuery.data?.length ? (
        <EmptyStateView
          title="لا توجد بروتوكولات في هذا التصنيف"
          message="جرّب اختيار تصنيف آخر أو أنشئ بروتوكولاً مخصصاً."
        />
      ) : (
        <View style={styles.list}>
          {protocolsQuery.data.map((protocol) => (
            <TouchableOpacity
              key={protocol.id}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('ProtocolDetail', { protocol })}
            >
              <GlassCard style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={styles.durationPill}>
                    <Clock size={13} color={colors.goldBright} />
                    <Text style={styles.durationText}>{protocol.duration_minutes} د</Text>
                  </View>
                  <StatusBadge label={PROTOCOL_CATEGORY_LABELS[protocol.category]} />
                </View>

                <Text style={styles.title}>{protocol.title_ar || protocol.title}</Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {protocol.description}
                </Text>

                <View style={styles.footerRow}>
                  <Text style={styles.stepsCount}>{protocol.steps.length} خطوات تنفيذية</Text>
                  {protocol.is_template ? (
                    <View style={styles.templateTag}>
                      <Sparkles size={12} color={colors.goldBright} />
                      <Text style={styles.templateText}>بروتوكول قياسي</Text>
                    </View>
                  ) : null}
                </View>
              </GlassCard>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  durationPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicBold,
    fontSize: 12,
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 16,
    textAlign: 'right',
  },
  desc: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'right',
  },
  footerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stepsCount: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 11,
  },
  templateTag: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  templateText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicMedium,
    fontSize: 11,
  },
});
