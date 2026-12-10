import React from 'react';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BookOpen, HeartPulse, Home, User, Utensils } from 'lucide-react-native';
import { useAuthStore } from '@/store/authStore';
import { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { colors, typography } from '@/theme/tokens';

// Screens
import { AuthScreen } from '@/screens/auth/AuthScreen';
import { PlayerDashboardScreen } from '@/screens/dashboard/PlayerDashboardScreen';
import { RecoveryHubScreen } from '@/screens/recovery/RecoveryHubScreen';
import { MorningCheckinScreen } from '@/screens/recovery/MorningCheckinScreen';
import { DailyPrescriptionFormScreen } from '@/screens/recovery/DailyPrescriptionFormScreen';
import { ProtocolsListScreen } from '@/screens/protocols/ProtocolsListScreen';
import { ProtocolDetailScreen } from '@/screens/protocols/ProtocolDetailScreen';
import { ProtocolFormScreen } from '@/screens/protocols/ProtocolFormScreen';
import { NutritionHubScreen } from '@/screens/nutrition/NutritionHubScreen';
import { NutritionProfileFormScreen } from '@/screens/nutrition/NutritionProfileFormScreen';
import { NutritionPlanFormScreen } from '@/screens/nutrition/NutritionPlanFormScreen';
import { HydrationLogScreen } from '@/screens/nutrition/HydrationLogScreen';
import { SupplementsHubScreen } from '@/screens/supplements/SupplementsHubScreen';
import { PerformanceLabScreen } from '@/screens/performance/PerformanceLabScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { TeamsManagementScreen } from '@/screens/profile/TeamsManagementScreen';
import { CoachDashboardScreen } from '@/screens/dashboards/CoachDashboardScreen';
import { SpecialistDashboardScreen } from '@/screens/dashboards/SpecialistDashboardScreen';
import { SystemDiagnosticsScreen } from '@/screens/system/SystemDiagnosticsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.goldBright,
    background: colors.bgDeep,
    card: colors.bgPrimary,
    text: colors.textPrimary,
    border: colors.borderSubtle,
    notification: colors.goldBright,
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgPrimary,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.goldBright,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: typography.fontArabicSemiBold,
          fontSize: 11,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={PlayerDashboardScreen}
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="RecoveryTab"
        component={RecoveryHubScreen}
        options={{
          title: 'الاستشفاء',
          tabBarIcon: ({ color, size }) => <HeartPulse size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="NutritionTab"
        component={NutritionHubScreen}
        options={{
          title: 'التغذية',
          tabBarIcon: ({ color, size }) => <Utensils size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProtocolsTab"
        component={ProtocolsListScreen}
        options={{
          title: 'البروتوكولات',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'حسابي',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const profile = useAuthStore((s) => s.profile);
  const isAuthenticated = Boolean(accessToken && profile);

  if (!isAuthenticated) {
    return (
      <NavigationContainer theme={AppTheme}>
        <AuthScreen />
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer theme={AppTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.bgPrimary },
          headerTintColor: colors.goldBright,
          headerTitleStyle: {
            color: colors.textPrimary,
            fontFamily: typography.fontArabicBold,
            fontSize: 16,
          },
          headerBackTitle: 'رجوع',
          contentStyle: { backgroundColor: colors.bgDeep },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MorningCheckin"
          component={MorningCheckinScreen}
          options={{ title: 'الفحص الصباحي والجاهزية' }}
        />
        <Stack.Screen
          name="DailyPrescriptionForm"
          component={DailyPrescriptionFormScreen}
          options={{ title: 'وصفة الاستشفاء اليومية' }}
        />
        <Stack.Screen
          name="ProtocolDetail"
          component={ProtocolDetailScreen}
          options={{ title: 'تفاصيل البروتوكول' }}
        />
        <Stack.Screen
          name="ProtocolForm"
          component={ProtocolFormScreen}
          options={{ title: 'إدارة البروتوكول' }}
        />
        <Stack.Screen
          name="NutritionProfileForm"
          component={NutritionProfileFormScreen}
          options={{ title: 'الملف الغذائي للاعب' }}
        />
        <Stack.Screen
          name="NutritionPlanForm"
          component={NutritionPlanFormScreen}
          options={{ title: 'المساعد الغذائي' }}
        />
        <Stack.Screen
          name="HydrationLog"
          component={HydrationLogScreen}
          options={{ title: 'تسجيل السوائل' }}
        />
        <Stack.Screen
          name="SupplementsHub"
          component={SupplementsHubScreen}
          options={{ title: 'المكملات الذكية (BetterFit)' }}
        />
        <Stack.Screen
          name="PerformanceLab"
          component={PerformanceLabScreen}
          options={{ title: 'مختبر الأداء والملف الرقمي' }}
        />
        <Stack.Screen
          name="TeamsManagement"
          component={TeamsManagementScreen}
          options={{ title: 'الفرق والمواسم واللاعبون' }}
        />
        <Stack.Screen
          name="CoachDashboard"
          component={CoachDashboardScreen}
          options={{ title: 'لوحة المدرب' }}
        />
        <Stack.Screen
          name="SpecialistDashboard"
          component={SpecialistDashboardScreen}
          options={{ title: 'لوحة الأخصائي السريري' }}
        />
        <Stack.Screen
          name="SystemDiagnostics"
          component={SystemDiagnosticsScreen}
          options={{ title: 'تشخيص الخادم وقاعدة البيانات' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
