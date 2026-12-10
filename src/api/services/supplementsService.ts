import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  PlayerSupplementPlanCreate,
  PlayerSupplementPlanRead,
  SmartDosageTimeRequest,
  SmartDosageTimeResponse,
  SupplementAssessmentCreate,
  SupplementAssessmentRead,
  SupplementInteractionRead,
  SupplementRead,
} from '@/types/api';

export const supplementsService = {
  async listSupplements(mvpOnly = false): Promise<SupplementRead[]> {
    const { data } = await apiClient.get<SupplementRead[]>(ENDPOINTS.SUPPLEMENTS, {
      params: { mvp_only: mvpOnly },
    });
    return data;
  },

  async listSupplementInteractions(slug: string): Promise<SupplementInteractionRead[]> {
    const { data } = await apiClient.get<SupplementInteractionRead[]>(
      ENDPOINTS.SUPPLEMENT_INTERACTIONS(slug)
    );
    return data;
  },

  async runSmartDosageTime(payload: SmartDosageTimeRequest): Promise<SmartDosageTimeResponse> {
    const { data } = await apiClient.post<SmartDosageTimeResponse>(
      ENDPOINTS.SUPPLEMENTS_SMART_DOSAGE_TIME,
      payload
    );
    return data;
  },

  async createAssessment(
    payload: SupplementAssessmentCreate
  ): Promise<SupplementAssessmentRead> {
    const { data } = await apiClient.post<SupplementAssessmentRead>(
      ENDPOINTS.SUPPLEMENTS_ASSESSMENTS,
      payload
    );
    return data;
  },

  async assignPlayerPlan(
    payload: PlayerSupplementPlanCreate
  ): Promise<PlayerSupplementPlanRead> {
    const { data } = await apiClient.post<PlayerSupplementPlanRead>(
      ENDPOINTS.SUPPLEMENTS_PLANS,
      payload
    );
    return data;
  },

  async listPlayerPlans(playerId: string): Promise<PlayerSupplementPlanRead[]> {
    const { data } = await apiClient.get<PlayerSupplementPlanRead[]>(
      ENDPOINTS.SUPPLEMENTS_PLANS_BY_PLAYER(playerId)
    );
    return data;
  },
};
