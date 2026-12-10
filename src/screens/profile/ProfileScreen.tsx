import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  Database,
  LogOut,
  Shield,
  Stethoscope,
  Users,
  Lock,
  Save,
} from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { SectionHeader, StatusBadge } from '@/components/common/SectionHeader';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { authService } from '@/api/services/authService';
import { useAuthStore } from '@/store/authStore';
import { RootStackParamList } from '@/navigation/types';
import { USER_ROLE_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const LANG_OPTIONS = [
  { value: 'ar', label: 'العربية (ar)' },
  { value: 'fr', label: 'الفرنسية (fr)' },
  { value: 'en', label: 'الإنجليزية (en)' },
];

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const storedProfile = useAuthStore((s) => s.profile);
  const updateStoreProfile = useAuthStore((s) => s.updateProfile);
  const clearSession = useAuthStore((s) => s.clearSession);

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authService.getMe(),
    initialData: storedProfile ?? undefined,
  });

  const profile = meQuery.data ?? storedProfile;

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState(
    profile?.preferred_language ?? 'ar'
  );
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? '');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const updateMutation = useMutation({
    mutationFn: () =>
      authService.updateMe({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
        preferred_language: preferredLanguage,
        avatar_url: avatarUrl.trim() || null,
      }),
    onSuccess: async (updated) => {
      await updateStoreProfile(updated);
      queryClient.setQueryData(['auth', 'me'], updated);
      Alert.alert('تم الحفظ', 'تم تحديث ملفك الشخصي بنجاح.');
    },
    onError: (err) => {
      Alert.alert('تعذر التحديث', extractApiErrorMessage(err));
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('تم التغيير', 'تم تحديث كلمة المرور بنجاح.');
    },
    onError: (err) => {
      Alert.alert('تعذر تغيير كلمة المرور', extractApiErrorMessage(err));
    },
  });

  function confirmLogout() {
    Alert.alert('تسجيل الخروج', 'هل تريد إنهاء الجلسة الحالية؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'خروج',
        style: 'destructive',
        onPress: async () => {
          try {
            await authService.logout();
          } catch {
            // Best-effort server logout
          }
          await clearSession();
          queryClient.clear();
        },
      },
    ]);
  }

  return (
    <AppScreen refreshing={meQuery.isRefetching} onRefresh={() => meQuery.refetch()}>
      <GlassCard variant="hero" style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarInitial}>
            {profile?.full_name?.slice(0, 1) || 'N'}
          </Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>{profile?.full_name ?? 'مستخدم'}</Text>
          <Text style={styles.email}>{profile?.email}</Text>
          <StatusBadge
            label={profile ? USER_ROLE_LABELS[profile.role] : '—'}
            color={colors.goldBright}
            bgColor={colors.goldMuted}
          />
        </View>
      </GlassCard>

      <SectionHeader title="مراكز الإدارة ولوحات المتابعة" />
      <View style={styles.linksGrid}>
        <TouchableOpacity
          style={styles.linkCard}
          onPress={() => navigation.navigate('TeamsManagement')}
        >
          <Users size={22} color={colors.goldBright} />
          <Text style={styles.linkTitle}>الفرق والمواسم واللاعبون</Text>
          <Text style={styles.linkSub}>إدارة الفرق والتسجيلات</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkCard}
          onPress={() => navigation.navigate('CoachDashboard')}
        >
          <Shield size={22} color={colors.goldBright} />
          <Text style={styles.linkTitle}>لوحة المدرب والتقييم</Text>
          <Text style={styles.linkSub}>جاهزية التشكيلة والدراسة</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkCard}
          onPress={() => navigation.navigate('SpecialistDashboard')}
        >
          <Stethoscope size={22} color={colors.goldBright} />
          <Text style={styles.linkTitle}>لوحة الأخصائي السريري</Text>
          <Text style={styles.linkSub}>التقييمات والإنذارات الحرجة</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkCard}
          onPress={() => navigation.navigate('PerformanceLab')}
        >
          <Activity size={22} color={colors.goldBright} />
          <Text style={styles.linkTitle}>مختبر الأداء والملف الرقمي</Text>
          <Text style={styles.linkSub}>الحمل التدريبي والاختبارات</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.linkCard, styles.fullWidthCard]}
          onPress={() => navigation.navigate('SystemDiagnostics')}
        >
          <Database size={20} color={colors.info} />
          <View style={styles.rowText}>
            <Text style={styles.linkTitle}>تشخيص الخادم ومطابقة قاعدة البيانات</Text>
            <Text style={styles.linkSub}>Health • Automap Verify • Reflect • TS Types</Text>
          </View>
        </TouchableOpacity>
      </View>

      <SectionHeader title="تعديل الملف الشخصي" subtitle="PATCH /api/v1/auth/me" />
      <GlassCard style={styles.formCard}>
        <AppInput
          label="الاسم الكامل"
          value={fullName}
          onChangeText={setFullName}
          placeholder="الاسم الكامل"
        />
        <AppInput
          label="رقم الهاتف"
          value={phone}
          onChangeText={setPhone}
          placeholder="+213..."
          keyboardType="phone-pad"
          ltr
        />
        <AppInput
          label="رابط الصورة الشخصية (اختياري)"
          value={avatarUrl}
          onChangeText={setAvatarUrl}
          placeholder="https://..."
          autoCapitalize="none"
          ltr
        />
        <ChipSelector
          label="اللغة المفضلة"
          options={LANG_OPTIONS}
          value={preferredLanguage}
          onChange={setPreferredLanguage}
        />
        <PrimaryButton
          title="حفظ تعديلات الحساب"
          onPress={() => updateMutation.mutate()}
          loading={updateMutation.isPending}
          icon={<Save size={16} color={colors.bgDeep} />}
        />
      </GlassCard>

      <SectionHeader title="تغيير كلمة المرور" />
      <GlassCard style={styles.formCard}>
        <AppInput
          label="كلمة المرور الحالية"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          ltr
        />
        <AppInput
          label="كلمة المرور الجديدة"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          ltr
        />
        <PrimaryButton
          title="تحديث كلمة المرور"
          variant="secondary"
          loading={passwordMutation.isPending}
          onPress={() => {
            if (!currentPassword || newPassword.length < 6) {
              Alert.alert('تنبيه', 'أدخل كلمة المرور الحالية وكلمة مرور جديدة (6 أحرف على الأقل)');
              return;
            }
            passwordMutation.mutate();
          }}
          icon={<Lock size={16} color={colors.textPrimary} />}
        />
      </GlassCard>

      <PrimaryButton
        title="تسجيل الخروج"
        variant="danger"
        onPress={confirmLogout}
        icon={<LogOut size={16} color={colors.danger} />}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.goldBright,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: colors.bgDeep,
    fontFamily: typography.fontArabicExtraBold,
    fontSize: 26,
  },
  headerText: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 4,
  },
  name: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 18,
    textAlign: 'right',
  },
  email: {
    color: colors.textSecondary,
    fontFamily: typography.fontLatinRegular,
    fontSize: 12,
  },
  linksGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  linkCard: {
    width: '48.5%',
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceGlass,
    alignItems: 'flex-end',
    gap: 6,
  },
  fullWidthCard: {
    width: '100%',
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
    alignItems: 'flex-end',
  },
  linkTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 13,
    textAlign: 'right',
  },
  linkSub: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicRegular,
    fontSize: 11,
    textAlign: 'right',
  },
  formCard: {
    gap: spacing.md,
  },
});
