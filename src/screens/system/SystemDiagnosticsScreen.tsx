import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Code2, Database, Server } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { ErrorStateView, LoadingSkeleton } from '@/components/common/StateViews';
import { systemService } from '@/api/services/systemService';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, spacing, typography } from '@/theme/tokens';
import { ENV } from '@/config/env';

export function SystemDiagnosticsScreen() {
  const [showTsPreview, setShowTsPreview] = useState(false);

  const healthQuery = useQuery({
    queryKey: ['system', 'health'],
    queryFn: () => systemService.getHealth(),
  });

  const verifyQuery = useQuery({
    queryKey: ['system', 'automap-verify'],
    queryFn: () => systemService.verifyAutomap(),
  });

  const reflectQuery = useQuery({
    queryKey: ['system', 'automap-reflect'],
    queryFn: () => systemService.reflectAutomap(),
  });

  const tsQuery = useQuery({
    queryKey: ['system', 'automap-ts'],
    queryFn: () => systemService.getAutomapTypescriptTypes(),
    enabled: showTsPreview,
  });

  return (
    <AppScreen
      refreshing={healthQuery.isRefetching || verifyQuery.isRefetching || reflectQuery.isRefetching}
      onRefresh={() => {
        healthQuery.refetch();
        verifyQuery.refetch();
        reflectQuery.refetch();
      }}
    >
      <SectionHeader title="حالة الخادم الحي" subtitle={ENV.API_BASE_URL} />
      {healthQuery.isLoading ? (
        <LoadingSkeleton count={1} />
      ) : healthQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(healthQuery.error)}
          onRetry={() => healthQuery.refetch()}
        />
      ) : (
        <GlassCard style={styles.cardGap}>
          <View style={styles.rowBetween}>
            <StatusBadge
              label={healthQuery.data?.status ?? 'ok'}
              color={colors.success}
              bgColor={colors.successBg}
            />
            <View style={styles.iconRow}>
              <Server size={18} color={colors.goldBright} />
              <Text style={styles.cardTitle}>
                {healthQuery.data?.service ?? 'NutriRecovery Performance API'}
              </Text>
            </View>
          </View>
          <Text style={styles.subText}>الإصدار: {healthQuery.data?.version ?? '1.0.0'}</Text>
        </GlassCard>
      )}

      <SectionHeader title="التحقق من مطابقة قاعدة البيانات (Supabase Auto-Map)" />
      {verifyQuery.isLoading ? (
        <LoadingSkeleton count={1} />
      ) : verifyQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(verifyQuery.error)}
          onRetry={() => verifyQuery.refetch()}
        />
      ) : verifyQuery.data ? (
        <GlassCard style={styles.cardGap}>
          <View style={styles.rowBetween}>
            <StatusBadge
              label={verifyQuery.data.status}
              color={verifyQuery.data.status === 'matched' ? colors.success : colors.warning}
              bgColor={verifyQuery.data.status === 'matched' ? colors.successBg : colors.warningBg}
            />
            <View style={styles.iconRow}>
              <Database size={18} color={colors.goldBright} />
              <Text style={styles.cardTitle}>SQL vs ORM Parity</Text>
            </View>
          </View>
          <Text style={styles.subText}>
            جداول SQL: {verifyQuery.data.total_sql_tables} • جداول ORM: {verifyQuery.data.total_orm_tables} • متطابقة:{' '}
            {verifyQuery.data.matched_tables.length}
          </Text>
          <Text style={styles.mono}>
            {verifyQuery.data.matched_tables.join(', ')}
          </Text>
        </GlassCard>
      ) : null}

      <SectionHeader title="فحص الجداول الحية (Automap Reflect)" />
      {reflectQuery.isLoading ? (
        <LoadingSkeleton count={1} />
      ) : reflectQuery.isError ? (
        <ErrorStateView
          message={extractApiErrorMessage(reflectQuery.error)}
          onRetry={() => reflectQuery.refetch()}
        />
      ) : (
        <GlassCard style={styles.cardGap}>
          <Text style={styles.mono} numberOfLines={14}>
            {JSON.stringify(reflectQuery.data, null, 2)}
          </Text>
        </GlassCard>
      )}

      <SectionHeader title="أنواع TypeScript المولدة تلقائياً" />
      <PrimaryButton
        title={showTsPreview ? 'إخفاء معاينة TypeScript' : 'جلب أنواع Supabase TypeScript'}
        variant="outline"
        compact
        onPress={() => setShowTsPreview((v) => !v)}
        icon={<Code2 size={15} color={colors.goldBright} />}
      />
      {showTsPreview ? (
        tsQuery.isLoading ? (
          <LoadingSkeleton count={1} />
        ) : tsQuery.isError ? (
          <ErrorStateView
            message={extractApiErrorMessage(tsQuery.error)}
            onRetry={() => tsQuery.refetch()}
          />
        ) : (
          <GlassCard style={styles.cardGap}>
            <Text style={styles.cardTitle}>{tsQuery.data?.filename ?? 'types/supabase.ts'}</Text>
            <Text style={styles.mono} numberOfLines={24}>
              {tsQuery.data?.content ?? JSON.stringify(tsQuery.data, null, 2)}
            </Text>
          </GlassCard>
        )
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  cardGap: { gap: spacing.sm },
  rowBetween: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 14,
  },
  subText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    textAlign: 'right',
  },
  mono: {
    color: colors.textMuted,
    fontFamily: typography.fontLatinRegular,
    fontSize: 11,
    textAlign: 'left',
    lineHeight: 16,
  },
});
