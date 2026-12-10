import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  GenerateNutritionPlanRequest,
  HydrationLogCreate,
  HydrationLogRead,
  NutritionPlanCoachUpdate,
  NutritionPlanRead,
  NutritionProfileRead,
  NutritionProfileUpsert,
} from '@/types/api';

export const nutritionService = {
  async upsertProfile(
    playerId: string,
    payload: NutritionProfileUpsert
  ): Promise<NutritionProfileRead> {
    const { data } = await apiClient.put<NutritionProfileRead>(
      ENDPOINTS.NUTRITION_PROFILE(playerId),
      payload
    );
    return data;
  },

  async getProfile(playerId: string): Promise<NutritionProfileRead> {
    const { data } = await apiClient.get<NutritionProfileRead>(
      ENDPOINTS.NUTRITION_PROFILE(playerId)
    );
    return data;
  },

  async generatePlan(payload: GenerateNutritionPlanRequest): Promise<NutritionPlanRead> {
    const { data } = await apiClient.post<NutritionPlanRead>(
      ENDPOINTS.NUTRITION_PLANS_GENERATE,
      payload
    );
    return data;
  },

  async coachUpdatePlan(
    planId: string,
    payload: NutritionPlanCoachUpdate
  ): Promise<NutritionPlanRead> {
    const { data } = await apiClient.patch<NutritionPlanRead>(
      ENDPOINTS.NUTRITION_PLAN_BY_ID(planId),
      payload
    );
    return data;
  },

  async listPlayerPlans(playerId: string): Promise<NutritionPlanRead[]> {
    const { data } = await apiClient.get<NutritionPlanRead[]>(
      ENDPOINTS.NUTRITION_PLANS_BY_PLAYER(playerId)
    );
    return data;
  },

  async logHydration(payload: HydrationLogCreate): Promise<HydrationLogRead> {
    const { data } = await apiClient.post<HydrationLogRead>(
      ENDPOINTS.NUTRITION_HYDRATION,
      payload
    );
    return data;
  },
};
