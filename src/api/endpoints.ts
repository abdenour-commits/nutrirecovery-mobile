export const ENDPOINTS = {
  // Health
  HEALTH: '/health',

  // Auth, Profiles & Teams
  AUTH_TOKEN_DEV: '/api/v1/auth/token/dev',
  AUTH_PROFILES: '/api/v1/auth/profiles',
  AUTH_ME: '/api/v1/auth/me',
  AUTH_TEAMS: '/api/v1/auth/teams',
  AUTH_SEASONS: '/api/v1/auth/seasons',
  AUTH_MEMBERSHIPS: '/api/v1/auth/memberships',
  AUTH_TEAM_PLAYERS: (teamId: string) => `/api/v1/auth/teams/${teamId}/players`,
  // Extended live-backend auth endpoints
  AUTH_LOGIN: '/api/v1/auth/login',
  AUTH_SIGNUP: '/api/v1/auth/signup',
  AUTH_REFRESH: '/api/v1/auth/refresh',
  AUTH_LOGOUT: '/api/v1/auth/logout',
  AUTH_CHECK_USERNAME: '/api/v1/auth/check-username',
  AUTH_CHANGE_PASSWORD: '/api/v1/auth/change-password',

  // System 1: Muscle Recovery Protocols
  RECOVERY_PROTOCOLS: '/api/v1/recovery/protocols',
  RECOVERY_PROTOCOL_BY_ID: (protocolId: string) => `/api/v1/recovery/protocols/${protocolId}`,
  RECOVERY_PRESCRIPTIONS_DAILY: '/api/v1/recovery/prescriptions/daily',
  RECOVERY_PRESCRIPTIONS_BY_PLAYER: (playerId: string) =>
    `/api/v1/recovery/prescriptions/${playerId}`,
  RECOVERY_PRESCRIPTION_COMPLETE: (prescriptionId: string) =>
    `/api/v1/recovery/prescriptions/${prescriptionId}/complete`,

  // System 2: Sports Nutrition & Hydration
  NUTRITION_PROFILE: (playerId: string) => `/api/v1/nutrition/profiles/${playerId}`,
  NUTRITION_PLANS_GENERATE: '/api/v1/nutrition/plans/generate',
  NUTRITION_PLAN_BY_ID: (planId: string) => `/api/v1/nutrition/plans/${planId}`,
  NUTRITION_PLANS_BY_PLAYER: (playerId: string) => `/api/v1/nutrition/plans/${playerId}`,
  NUTRITION_HYDRATION: '/api/v1/nutrition/hydration',

  // System 3: Performance Lab & Season File
  PERFORMANCE_SESSIONS: '/api/v1/performance/sessions',
  PERFORMANCE_MATCHES: '/api/v1/performance/matches',
  PERFORMANCE_TESTS: '/api/v1/performance/tests',
  PERFORMANCE_VIDEOS: '/api/v1/performance/videos',
  PERFORMANCE_SEASON_FILE: (playerId: string) => `/api/v1/performance/season-file/${playerId}`,

  // System 4: Sleep, Daily Readiness & Fatigue Warnings
  WELLNESS_CHECKINS: '/api/v1/wellness/checkins',
  WELLNESS_CHECKINS_BY_PLAYER: (playerId: string) => `/api/v1/wellness/checkins/${playerId}`,
  WELLNESS_ALERTS_BY_PLAYER: (playerId: string) => `/api/v1/wellness/alerts/${playerId}`,
  WELLNESS_ALERT_ACKNOWLEDGE: (alertId: string) =>
    `/api/v1/wellness/alerts/${alertId}/acknowledge`,

  // Module 4: BetterFit Supplement Intelligence
  SUPPLEMENTS: '/api/v1/supplements',
  SUPPLEMENT_INTERACTIONS: (slug: string) => `/api/v1/supplements/${slug}/interactions`,
  SUPPLEMENTS_SMART_DOSAGE_TIME: '/api/v1/supplements/smart-dosage-time',
  SUPPLEMENTS_ASSESSMENTS: '/api/v1/supplements/assessments',
  SUPPLEMENTS_PLANS: '/api/v1/supplements/plans',
  SUPPLEMENTS_PLANS_BY_PLAYER: (playerId: string) => `/api/v1/supplements/plans/${playerId}`,

  // System 5: Player, Coach & Specialist Dashboards
  DASHBOARD_PLAYER: (playerId: string) => `/api/v1/dashboard/player/${playerId}`,
  DASHBOARD_COACH: (teamId: string) => `/api/v1/dashboard/coach/${teamId}`,
  DASHBOARD_SPECIALIST: '/api/v1/dashboard/specialist',
  DASHBOARD_PILOT_EVALUATIONS: '/api/v1/dashboard/pilot-evaluations',

  // Supabase DB Auto-Mapping
  AUTOMAP_VERIFY: '/api/v1/automap/verify',
  AUTOMAP_REFLECT: '/api/v1/automap/reflect',
  AUTOMAP_TYPESCRIPT_TYPES: '/api/v1/automap/typescript-types',
} as const;
