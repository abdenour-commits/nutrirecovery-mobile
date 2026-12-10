import { NavigatorScreenParams } from '@react-navigation/native';
import { NutritionPlanRead, RecoveryProtocolRead } from '@/types/api';

export type MainTabParamList = {
  HomeTab: undefined;
  RecoveryTab: undefined;
  NutritionTab: undefined;
  ProtocolsTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  MorningCheckin: undefined;
  ProtocolDetail: { protocol: RecoveryProtocolRead };
  ProtocolForm: { protocol?: RecoveryProtocolRead } | undefined;
  DailyPrescriptionForm: undefined;
  NutritionProfileForm: undefined;
  NutritionPlanForm: { existingPlan?: NutritionPlanRead } | undefined;
  HydrationLog: undefined;
  SupplementsHub: undefined;
  PerformanceLab: undefined;
  TeamsManagement: undefined;
  CoachDashboard: { teamId?: string } | undefined;
  SpecialistDashboard: undefined;
  SystemDiagnostics: undefined;
};
