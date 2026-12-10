# API Coverage Report — NutriRecovery Performance

Base URL: `https://wassim-memoire.vercel.app`  
OpenAPI Specification Version: `3.1.0` (API `1.0.0`)

جميع نقاط النهاية الموثقة في مواصفة OpenAPI (عددها **44 نقطة نهاية**) مدمجة بالكامل في طبقة الخدمات (`src/api/services/`) ومرتبطة بشاشات فعلية داخل التطبيق.

| # | Method | Path | Service Method | Screen / Workflow | Status |
|---|--------|------|----------------|-------------------|--------|
| 1 | `POST` | `/api/v1/auth/token/dev` | `authService.issueDevToken` | `AuthScreen` (JWT / Dev tab) | Integrated |
| 2 | `POST` | `/api/v1/auth/profiles` | `authService.createProfile` | `TeamsManagementScreen` | Integrated |
| 3 | `GET` | `/api/v1/auth/me` | `authService.getMe` | `ProfileScreen`, `AuthScreen` | Integrated |
| 4 | `PATCH` | `/api/v1/auth/me` | `authService.updateMe` | `ProfileScreen` | Integrated |
| 5 | `POST` | `/api/v1/auth/teams` | `authService.createTeam` | `TeamsManagementScreen` | Integrated |
| 6 | `GET` | `/api/v1/auth/teams` | `authService.listTeams` | `TeamsManagementScreen`, `CoachDashboardScreen` | Integrated |
| 7 | `POST` | `/api/v1/auth/seasons` | `authService.createSeason` | `TeamsManagementScreen` | Integrated |
| 8 | `POST` | `/api/v1/auth/memberships` | `authService.addMembership` | `TeamsManagementScreen` | Integrated |
| 9 | `GET` | `/api/v1/auth/teams/{team_id}/players` | `authService.listTeamPlayers` | `TeamsManagementScreen` | Integrated |
| 10 | `GET` | `/api/v1/recovery/protocols` | `recoveryService.listProtocols` | `ProtocolsListScreen` | Integrated |
| 11 | `POST` | `/api/v1/recovery/protocols` | `recoveryService.createProtocol` | `ProtocolFormScreen` | Integrated |
| 12 | `PATCH` | `/api/v1/recovery/protocols/{protocol_id}` | `recoveryService.updateProtocol` | `ProtocolFormScreen` | Integrated |
| 13 | `POST` | `/api/v1/recovery/prescriptions/daily` | `recoveryService.generateDailyPrescription` | `DailyPrescriptionFormScreen` | Integrated |
| 14 | `GET` | `/api/v1/recovery/prescriptions/{player_id}` | `recoveryService.listPlayerPrescriptions` | `RecoveryHubScreen` | Integrated |
| 15 | `POST` | `/api/v1/recovery/prescriptions/{prescription_id}/complete` | `recoveryService.completePrescription` | `PlayerDashboardScreen`, `RecoveryHubScreen` | Integrated |
| 16 | `PUT` | `/api/v1/nutrition/profiles/{player_id}` | `nutritionService.upsertProfile` | `NutritionProfileFormScreen` | Integrated |
| 17 | `GET` | `/api/v1/nutrition/profiles/{player_id}` | `nutritionService.getProfile` | `NutritionHubScreen`, `NutritionProfileFormScreen` | Integrated |
| 18 | `POST` | `/api/v1/nutrition/plans/generate` | `nutritionService.generatePlan` | `NutritionPlanFormScreen` | Integrated |
| 19 | `PATCH` | `/api/v1/nutrition/plans/{plan_id}` | `nutritionService.coachUpdatePlan` | `NutritionPlanFormScreen` | Integrated |
| 20 | `GET` | `/api/v1/nutrition/plans/{player_id}` | `nutritionService.listPlayerPlans` | `NutritionHubScreen` | Integrated |
| 21 | `POST` | `/api/v1/nutrition/hydration` | `nutritionService.logHydration` | `PlayerDashboardScreen`, `HydrationLogScreen` | Integrated |
| 22 | `POST` | `/api/v1/performance/sessions` | `performanceService.logTrainingSession` | `PerformanceLabScreen` | Integrated |
| 23 | `POST` | `/api/v1/performance/matches` | `performanceService.createMatch` | `PerformanceLabScreen` | Integrated |
| 24 | `POST` | `/api/v1/performance/tests` | `performanceService.recordPerformanceTest` | `PerformanceLabScreen` | Integrated |
| 25 | `POST` | `/api/v1/performance/videos` | `performanceService.createVideoAnalysis` | `PerformanceLabScreen` | Integrated |
| 26 | `GET` | `/api/v1/performance/season-file/{player_id}` | `performanceService.getSeasonDigitalFile` | `PerformanceLabScreen` | Integrated |
| 27 | `POST` | `/api/v1/wellness/checkins` | `wellnessService.submitDailyCheckin` | `MorningCheckinScreen` | Integrated |
| 28 | `GET` | `/api/v1/wellness/checkins/{player_id}` | `wellnessService.listCheckins` | `RecoveryHubScreen` | Integrated |
| 29 | `GET` | `/api/v1/wellness/alerts/{player_id}` | `wellnessService.listFatigueAlerts` | `RecoveryHubScreen` | Integrated |
| 30 | `POST` | `/api/v1/wellness/alerts/{alert_id}/acknowledge` | `wellnessService.acknowledgeAlert` | `RecoveryHubScreen`, `SpecialistDashboardScreen` | Integrated |
| 31 | `GET` | `/api/v1/supplements` | `supplementsService.listSupplements` | `SupplementsHubScreen` | Integrated |
| 32 | `GET` | `/api/v1/supplements/{slug}/interactions` | `supplementsService.listSupplementInteractions` | `SupplementsHubScreen` | Integrated |
| 33 | `POST` | `/api/v1/supplements/smart-dosage-time` | `supplementsService.runSmartDosageTime` | `SupplementsHubScreen` | Integrated |
| 34 | `POST` | `/api/v1/supplements/assessments` | `supplementsService.createAssessment` | `SupplementsHubScreen` | Integrated |
| 35 | `POST` | `/api/v1/supplements/plans` | `supplementsService.assignPlayerPlan` | `SupplementsHubScreen` | Integrated |
| 36 | `GET` | `/api/v1/supplements/plans/{player_id}` | `supplementsService.listPlayerPlans` | `SupplementsHubScreen` | Integrated |
| 37 | `GET` | `/api/v1/dashboard/player/{player_id}` | `dashboardService.getPlayerDashboard` | `PlayerDashboardScreen` | Integrated |
| 38 | `GET` | `/api/v1/dashboard/coach/{team_id}` | `dashboardService.getCoachDashboard` | `CoachDashboardScreen` | Integrated |
| 39 | `GET` | `/api/v1/dashboard/specialist` | `dashboardService.getSpecialistDashboard` | `SpecialistDashboardScreen` | Integrated |
| 40 | `POST` | `/api/v1/dashboard/pilot-evaluations` | `dashboardService.createPilotEvaluation` | `CoachDashboardScreen` | Integrated |
| 41 | `GET` | `/api/v1/automap/verify` | `systemService.verifyAutomap` | `SystemDiagnosticsScreen` | Integrated |
| 42 | `GET` | `/api/v1/automap/reflect` | `systemService.reflectAutomap` | `SystemDiagnosticsScreen` | Integrated |
| 43 | `GET` | `/api/v1/automap/typescript-types` | `systemService.getAutomapTypescriptTypes` | `SystemDiagnosticsScreen` | Integrated |
| 44 | `GET` | `/health` | `systemService.getHealth` | `AuthScreen`, `SystemDiagnosticsScreen` | Integrated |

## ملاحظات موثقة حول الخادم الحي (Backend Limitations & Notes)

1. **حماية نقطة إنشاء الملفات (`POST /api/v1/auth/profiles`)**: رغم عدم إدراج `security` في مستند OpenAPI لهذه النقطة، يفرض الخادم الحي وجود ترويسة `Authorization: Bearer <jwt>` ويرفض الطلبات غير المصادقة بالخطأ `401`. لذلك تم وضع شاشة إنشاء الملف داخل القسم المحمي بعد تسجيل الدخول، مع توفير تسجيل الحساب المباشر (`/api/v1/auth/signup`) وتسجيل الدخول (`/api/v1/auth/login`) في شاشة المصادقة.
2. **نقطة `POST /api/v1/auth/token/dev`**: تعمل على الخادم الحي فقط للمعرفات (`user_id`) الموجودة مسبقاً في جدول `profiles` (وإلا تُرجع `404 Profile not found`).
3. **نقطة `X-Dev-User-Id`**: يتم إرسالها تلقائياً في الترويسات عند ضبطها، إلا أن الخادم الحي يتطلب دائماً `Authorization: Bearer <jwt>` معها.
4. **ملاحظات المصادقة الإضافية في الخادم الحي**: يدعم الخادم المنشور أيضاً `/api/v1/auth/login` و`/api/v1/auth/signup` و`/api/v1/auth/refresh` و`/api/v1/auth/logout` و`/api/v1/auth/check-username` و`/api/v1/auth/change-password`، وقد تم دمجها في التطبيق لتوفير تجربة مستخدم حقيقية متكاملة مع الخادم الحي.
