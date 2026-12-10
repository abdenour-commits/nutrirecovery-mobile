import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { KeyRound, ShieldCheck, UserPlus, Wifi } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { BrandMark } from '@/components/common/BrandMark';
import { GlassCard } from '@/components/common/GlassCard';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { StatusBadge } from '@/components/common/SectionHeader';
import { AppInput } from '@/components/forms/AppInput';
import { ChipSelector } from '@/components/forms/ChipSelector';
import { authService } from '@/api/services/authService';
import { systemService } from '@/api/services/systemService';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types/api';
import { USER_ROLE_LABELS } from '@/utils/arabicLabels';
import { extractApiErrorMessage } from '@/utils/formatters';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { ENV } from '@/config/env';

type AuthMode = 'login' | 'signup' | 'dev_token';

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'player', label: USER_ROLE_LABELS.player },
  { value: 'coach', label: USER_ROLE_LABELS.coach },
  { value: 'specialist', label: USER_ROLE_LABELS.specialist },
];

export function AuthScreen() {
  const setSession = useAuthStore((s) => s.setSession);
  const setDevUserId = useAuthStore((s) => s.setDevUserId);

  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [healthText, setHealthText] = useState<string | null>(null);

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Signup fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('player');
  const [usernameStatus, setUsernameStatus] = useState<string | null>(null);

  // OpenAPI Dev Token / Direct JWT fields
  const [devUserUuid, setDevUserUuid] = useState('');
  const [manualBearerJwt, setManualBearerJwt] = useState('');

  async function handleCheckHealth() {
    setErrorMsg(null);
    try {
      const res = await systemService.getHealth();
      setHealthText(`الخادم متصل (${res.status} • v${res.version ?? '1.0.0'})`);
    } catch (err) {
      setHealthText(null);
      setErrorMsg(extractApiErrorMessage(err));
    }
  }

  async function handleLogin() {
    if (!username.trim() || !password) {
      setErrorMsg('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await authService.login({ username: username.trim(), password });
      await setSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token ?? null,
        profile: res.profile,
      });
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckUsername() {
    if (!username.trim()) return;
    try {
      const res = await authService.checkUsername(username.trim());
      setUsernameStatus(res.available ? 'اسم المستخدم متاح' : 'اسم المستخدم مستخدم مسبقاً');
    } catch {
      setUsernameStatus(null);
    }
  }

  async function handleSignup() {
    if (!username.trim() || !password || !email.trim() || !fullName.trim()) {
      setErrorMsg('يرجى تعبئة الاسم الكامل والبريد الإلكتروني واسم المستخدم وكلمة المرور');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await authService.signup({
        username: username.trim(),
        password,
        email: email.trim(),
        full_name: fullName.trim(),
        role,
        phone: phone.trim() || null,
        preferred_language: 'ar',
      });
      await setSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token ?? null,
        profile: res.profile,
      });
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleDevTokenLogin() {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (manualBearerJwt.trim()) {
        // Persist manual token & optional X-Dev-User-Id, then fetch /api/v1/auth/me
        useAuthStore.setState({
          accessToken: manualBearerJwt.trim(),
          devUserId: devUserUuid.trim() || null,
        });
        const profile = await authService.getMe();
        await setSession({
          accessToken: manualBearerJwt.trim(),
          profile,
          devUserId: devUserUuid.trim() || null,
        });
      } else if (devUserUuid.trim()) {
        const res = await authService.issueDevToken({ user_id: devUserUuid.trim() });
        await setDevUserId(devUserUuid.trim());
        await setSession({
          accessToken: res.access_token,
          refreshToken: res.refresh_token ?? null,
          profile: res.profile,
          devUserId: devUserUuid.trim(),
        });
      } else {
        setErrorMsg('أدخل معرف UUID للمستخدم أو رمز Bearer JWT للمتابعة');
      }
    } catch (err) {
      useAuthStore.setState({ accessToken: null, devUserId: null });
      setErrorMsg(extractApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.heroHeader}>
        <BrandMark size={52} />
        <TouchableOpacity onPress={handleCheckHealth} style={styles.healthBtn}>
          <Wifi size={15} color={colors.goldBright} />
          <Text style={styles.healthBtnText}>فحص الاتصال</Text>
        </TouchableOpacity>
      </View>

      {healthText ? <StatusBadge label={healthText} color={colors.success} bgColor={colors.successBg} /> : null}

      <GlassCard variant="hero" style={styles.introCard}>
        <Text style={styles.welcomeTitle}>مرحباً بك في NutriRecovery Performance</Text>
        <Text style={styles.welcomeSub}>
          منظومة متكاملة للاستشفاء العضلي، التغذية الرياضية، مختبر الأداء، والجاهزية اليومية للاعبي كرة القدم.
        </Text>
        <Text style={styles.serverCaption}>الخادم المتصل: {ENV.API_BASE_URL}</Text>
      </GlassCard>

      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => {
            setMode('login');
            setErrorMsg(null);
          }}
          style={[styles.tabItem, mode === 'login' && styles.tabActive]}
        >
          <ShieldCheck size={16} color={mode === 'login' ? colors.bgDeep : colors.textSecondary} />
          <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>تسجيل الدخول</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setMode('signup');
            setErrorMsg(null);
          }}
          style={[styles.tabItem, mode === 'signup' && styles.tabActive]}
        >
          <UserPlus size={16} color={mode === 'signup' ? colors.bgDeep : colors.textSecondary} />
          <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>حساب جديد</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setMode('dev_token');
            setErrorMsg(null);
          }}
          style={[styles.tabItem, mode === 'dev_token' && styles.tabActive]}
        >
          <KeyRound size={16} color={mode === 'dev_token' ? colors.bgDeep : colors.textSecondary} />
          <Text style={[styles.tabText, mode === 'dev_token' && styles.tabTextActive]}>JWT / Dev</Text>
        </TouchableOpacity>
      </View>

      <GlassCard style={styles.formCard}>
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {mode === 'login' ? (
          <View style={styles.formFields}>
            <AppInput
              label="اسم المستخدم أو البريد"
              placeholder="مثال: player_10"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              ltr
            />
            <AppInput
              label="كلمة المرور"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              ltr
            />
            <PrimaryButton title="دخول إلى المنصة" onPress={handleLogin} loading={loading} />
          </View>
        ) : null}

        {mode === 'signup' ? (
          <View style={styles.formFields}>
            <AppInput
              label="الاسم الكامل"
              placeholder="مثال: رياض محرز"
              value={fullName}
              onChangeText={setFullName}
            />
            <AppInput
              label="البريد الإلكتروني"
              placeholder="player@club.dz"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              ltr
            />
            <AppInput
              label="اسم المستخدم"
              placeholder="riyad_26"
              value={username}
              onChangeText={(t) => {
                setUsername(t);
                setUsernameStatus(null);
              }}
              onBlur={handleCheckUsername}
              autoCapitalize="none"
              helper={usernameStatus ?? undefined}
              ltr
            />
            <AppInput
              label="كلمة المرور"
              placeholder="6 أحرف على الأقل"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              ltr
            />
            <AppInput
              label="رقم الهاتف (اختياري)"
              placeholder="+213..."
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              ltr
            />
            <ChipSelector
              label="الدور داخل المنصة"
              options={ROLE_OPTIONS}
              value={role}
              onChange={setRole}
            />
            <PrimaryButton title="إنشاء الحساب والدخول" onPress={handleSignup} loading={loading} />
          </View>
        ) : null}

        {mode === 'dev_token' ? (
          <View style={styles.formFields}>
            <Text style={styles.devHelp}>
              يدعم الخادم إصدار رمز JWT تجريبي عبر نقطة OpenAPI{' '}
              <Text style={styles.mono}>POST /api/v1/auth/token/dev</Text> أو التحقق المباشر من رمز{' '}
              <Text style={styles.mono}>Bearer JWT</Text> عبر <Text style={styles.mono}>GET /api/v1/auth/me</Text>.
            </Text>
            <AppInput
              label="معرف المستخدم (Profile UUID)"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={devUserUuid}
              onChangeText={setDevUserUuid}
              autoCapitalize="none"
              ltr
            />
            <AppInput
              label="أو رمز Bearer JWT مباشر (اختياري)"
              placeholder="eyJhbGciOiJIUzI1NiIs..."
              value={manualBearerJwt}
              onChangeText={setManualBearerJwt}
              autoCapitalize="none"
              multiline
              ltr
            />
            <PrimaryButton
              title="مصادقة وفتح الجلسة"
              onPress={handleDevTokenLogin}
              loading={loading}
            />
          </View>
        ) : null}
      </GlassCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heroHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  healthBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.goldMuted,
  },
  healthBtnText: {
    color: colors.goldBright,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 12,
  },
  introCard: {
    gap: spacing.xs,
  },
  welcomeTitle: {
    color: colors.textPrimary,
    fontFamily: typography.fontArabicBold,
    fontSize: 18,
    textAlign: 'right',
  },
  welcomeSub: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'right',
  },
  serverCaption: {
    color: colors.goldBright,
    fontFamily: typography.fontLatinRegular,
    fontSize: 11,
    textAlign: 'left',
    marginTop: 4,
  },
  tabBar: {
    flexDirection: 'row-reverse',
    backgroundColor: colors.surfaceGlass,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.sm,
  },
  tabActive: {
    backgroundColor: colors.goldBright,
  },
  tabText: {
    color: colors.textSecondary,
    fontFamily: typography.fontArabicSemiBold,
    fontSize: 12,
  },
  tabTextActive: {
    color: colors.bgDeep,
    fontFamily: typography.fontArabicBold,
  },
  formCard: {
    gap: spacing.md,
  },
  formFields: {
    gap: spacing.md,
  },
  errorBox: {
    backgroundColor: colors.dangerBg,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  errorText: {
    color: '#FCA5A5',
    fontFamily: typography.fontArabicMedium,
    fontSize: 13,
    textAlign: 'right',
  },
  devHelp: {
    color: colors.textMuted,
    fontFamily: typography.fontArabicRegular,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'right',
  },
  mono: {
    fontFamily: typography.fontLatinSemiBold,
    color: colors.goldBright,
  },
});
