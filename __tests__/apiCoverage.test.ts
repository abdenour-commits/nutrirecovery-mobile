jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
  I18nManager: { isRTL: true, allowRTL: jest.fn(), forceRTL: jest.fn() },
}));
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { extra: { apiBaseUrl: 'https://wassim-memoire.vercel.app' } } },
}));

import { ENDPOINTS } from '@/api/endpoints';
import { authService } from '@/api/services/authService';
import { recoveryService } from '@/api/services/recoveryService';
import { nutritionService } from '@/api/services/nutritionService';
import { performanceService } from '@/api/services/performanceService';
import { wellnessService } from '@/api/services/wellnessService';
import { supplementsService } from '@/api/services/supplementsService';
import { dashboardService } from '@/api/services/dashboardService';
import { systemService } from '@/api/services/systemService';

describe('OpenAPI 3.1.0 Complete Endpoint Coverage', () => {
  const sampleId = '11111111-1111-4111-8111-111111111111';

  it('defines exact paths for all 44 OpenAPI operations', () => {
    expect(ENDPOINTS.HEALTH).toBe('/health');

    // Auth, Profiles & Teams
    expect(ENDPOINTS.AUTH_TOKEN_DEV).toBe('/api/v1/auth/token/dev');
    expect(ENDPOINTS.AUTH_PROFILES).toBe('/api/v1/auth/profiles');
    expect(ENDPOINTS.AUTH_ME).toBe('/api/v1/auth/me');
    expect(ENDPOINTS.AUTH_TEAMS).toBe('/api/v1/auth/teams');
    expect(ENDPOINTS.AUTH_SEASONS).toBe('/api/v1/auth/seasons');
    expect(ENDPOINTS.AUTH_MEMBERSHIPS).toBe('/api/v1/auth/memberships');
    expect(ENDPOINTS.AUTH_TEAM_PLAYERS(sampleId)).toBe(`/api/v1/auth/teams/${sampleId}/players`);

    // System 1: Muscle Recovery Protocols
    expect(ENDPOINTS.RECOVERY_PROTOCOLS).toBe('/api/v1/recovery/protocols');
    expect(ENDPOINTS.RECOVERY_PROTOCOL_BY_ID(sampleId)).toBe(
      `/api/v1/recovery/protocols/${sampleId}`
    );
    expect(ENDPOINTS.RECOVERY_PRESCRIPTIONS_DAILY).toBe('/api/v1/recovery/prescriptions/daily');
    expect(ENDPOINTS.RECOVERY_PRESCRIPTIONS_BY_PLAYER(sampleId)).toBe(
      `/api/v1/recovery/prescriptions/${sampleId}`
    );
    expect(ENDPOINTS.RECOVERY_PRESCRIPTION_COMPLETE(sampleId)).toBe(
      `/api/v1/recovery/prescriptions/${sampleId}/complete`
    );

    // System 2: Sports Nutrition & Hydration
    expect(ENDPOINTS.NUTRITION_PROFILE(sampleId)).toBe(`/api/v1/nutrition/profiles/${sampleId}`);
    expect(ENDPOINTS.NUTRITION_PLANS_GENERATE).toBe('/api/v1/nutrition/plans/generate');
    expect(ENDPOINTS.NUTRITION_PLAN_BY_ID(sampleId)).toBe(`/api/v1/nutrition/plans/${sampleId}`);
    expect(ENDPOINTS.NUTRITION_PLANS_BY_PLAYER(sampleId)).toBe(
      `/api/v1/nutrition/plans/${sampleId}`
    );
    expect(ENDPOINTS.NUTRITION_HYDRATION).toBe('/api/v1/nutrition/hydration');

    // System 3: Performance Lab & Season File
    expect(ENDPOINTS.PERFORMANCE_SESSIONS).toBe('/api/v1/performance/sessions');
    expect(ENDPOINTS.PERFORMANCE_MATCHES).toBe('/api/v1/performance/matches');
    expect(ENDPOINTS.PERFORMANCE_TESTS).toBe('/api/v1/performance/tests');
    expect(ENDPOINTS.PERFORMANCE_VIDEOS).toBe('/api/v1/performance/videos');
    expect(ENDPOINTS.PERFORMANCE_SEASON_FILE(sampleId)).toBe(
      `/api/v1/performance/season-file/${sampleId}`
    );

    // System 4: Sleep, Daily Readiness & Fatigue Warnings
    expect(ENDPOINTS.WELLNESS_CHECKINS).toBe('/api/v1/wellness/checkins');
    expect(ENDPOINTS.WELLNESS_CHECKINS_BY_PLAYER(sampleId)).toBe(
      `/api/v1/wellness/checkins/${sampleId}`
    );
    expect(ENDPOINTS.WELLNESS_ALERTS_BY_PLAYER(sampleId)).toBe(
      `/api/v1/wellness/alerts/${sampleId}`
    );
    expect(ENDPOINTS.WELLNESS_ALERT_ACKNOWLEDGE(sampleId)).toBe(
      `/api/v1/wellness/alerts/${sampleId}/acknowledge`
    );

    // Module 4: BetterFit Supplement Intelligence
    expect(ENDPOINTS.SUPPLEMENTS).toBe('/api/v1/supplements');
    expect(ENDPOINTS.SUPPLEMENT_INTERACTIONS('creatine-monohydrate')).toBe(
      '/api/v1/supplements/creatine-monohydrate/interactions'
    );
    expect(ENDPOINTS.SUPPLEMENTS_SMART_DOSAGE_TIME).toBe('/api/v1/supplements/smart-dosage-time');
    expect(ENDPOINTS.SUPPLEMENTS_ASSESSMENTS).toBe('/api/v1/supplements/assessments');
    expect(ENDPOINTS.SUPPLEMENTS_PLANS).toBe('/api/v1/supplements/plans');
    expect(ENDPOINTS.SUPPLEMENTS_PLANS_BY_PLAYER(sampleId)).toBe(
      `/api/v1/supplements/plans/${sampleId}`
    );

    // System 5: Dashboards
    expect(ENDPOINTS.DASHBOARD_PLAYER(sampleId)).toBe(`/api/v1/dashboard/player/${sampleId}`);
    expect(ENDPOINTS.DASHBOARD_COACH(sampleId)).toBe(`/api/v1/dashboard/coach/${sampleId}`);
    expect(ENDPOINTS.DASHBOARD_SPECIALIST).toBe('/api/v1/dashboard/specialist');
    expect(ENDPOINTS.DASHBOARD_PILOT_EVALUATIONS).toBe('/api/v1/dashboard/pilot-evaluations');

    // Supabase DB Auto-Mapping
    expect(ENDPOINTS.AUTOMAP_VERIFY).toBe('/api/v1/automap/verify');
    expect(ENDPOINTS.AUTOMAP_REFLECT).toBe('/api/v1/automap/reflect');
    expect(ENDPOINTS.AUTOMAP_TYPESCRIPT_TYPES).toBe('/api/v1/automap/typescript-types');
  });

  it('exposes service methods for every backend capability', () => {
    expect(typeof authService.issueDevToken).toBe('function');
    expect(typeof authService.createProfile).toBe('function');
    expect(typeof authService.getMe).toBe('function');
    expect(typeof authService.updateMe).toBe('function');
    expect(typeof authService.createTeam).toBe('function');
    expect(typeof authService.listTeams).toBe('function');
    expect(typeof authService.createSeason).toBe('function');
    expect(typeof authService.addMembership).toBe('function');
    expect(typeof authService.listTeamPlayers).toBe('function');

    expect(typeof recoveryService.listProtocols).toBe('function');
    expect(typeof recoveryService.createProtocol).toBe('function');
    expect(typeof recoveryService.updateProtocol).toBe('function');
    expect(typeof recoveryService.generateDailyPrescription).toBe('function');
    expect(typeof recoveryService.listPlayerPrescriptions).toBe('function');
    expect(typeof recoveryService.completePrescription).toBe('function');

    expect(typeof nutritionService.upsertProfile).toBe('function');
    expect(typeof nutritionService.getProfile).toBe('function');
    expect(typeof nutritionService.generatePlan).toBe('function');
    expect(typeof nutritionService.coachUpdatePlan).toBe('function');
    expect(typeof nutritionService.listPlayerPlans).toBe('function');
    expect(typeof nutritionService.logHydration).toBe('function');

    expect(typeof performanceService.logTrainingSession).toBe('function');
    expect(typeof performanceService.createMatch).toBe('function');
    expect(typeof performanceService.recordPerformanceTest).toBe('function');
    expect(typeof performanceService.createVideoAnalysis).toBe('function');
    expect(typeof performanceService.getSeasonDigitalFile).toBe('function');

    expect(typeof wellnessService.submitDailyCheckin).toBe('function');
    expect(typeof wellnessService.listCheckins).toBe('function');
    expect(typeof wellnessService.listFatigueAlerts).toBe('function');
    expect(typeof wellnessService.acknowledgeAlert).toBe('function');

    expect(typeof supplementsService.listSupplements).toBe('function');
    expect(typeof supplementsService.listSupplementInteractions).toBe('function');
    expect(typeof supplementsService.runSmartDosageTime).toBe('function');
    expect(typeof supplementsService.createAssessment).toBe('function');
    expect(typeof supplementsService.assignPlayerPlan).toBe('function');
    expect(typeof supplementsService.listPlayerPlans).toBe('function');

    expect(typeof dashboardService.getPlayerDashboard).toBe('function');
    expect(typeof dashboardService.getCoachDashboard).toBe('function');
    expect(typeof dashboardService.getSpecialistDashboard).toBe('function');
    expect(typeof dashboardService.createPilotEvaluation).toBe('function');

    expect(typeof systemService.getHealth).toBe('function');
    expect(typeof systemService.verifyAutomap).toBe('function');
    expect(typeof systemService.reflectAutomap).toBe('function');
    expect(typeof systemService.getAutomapTypescriptTypes).toBe('function');
  });
});
