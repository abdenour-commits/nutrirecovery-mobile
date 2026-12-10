import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  CoachDashboardResponse,
  PilotEvaluationCreate,
  PilotEvaluationRead,
  PlayerDashboardResponse,
  SpecialistDashboardResponse,
} from '@/types/api';

export const dashboardService = {
  async getPlayerDashboard(playerId: string): Promise<PlayerDashboardResponse> {
    const { data } = await apiClient.get<PlayerDashboardResponse>(
      ENDPOINTS.DASHBOARD_PLAYER(playerId)
    );
    return data;
  },

  async getCoachDashboard(teamId: string): Promise<CoachDashboardResponse> {
    const { data } = await apiClient.get<CoachDashboardResponse>(
      ENDPOINTS.DASHBOARD_COACH(teamId)
    );
    return data;
  },

  async getSpecialistDashboard(): Promise<SpecialistDashboardResponse> {
    const { data } = await apiClient.get<SpecialistDashboardResponse>(
      ENDPOINTS.DASHBOARD_SPECIALIST
    );
    return data;
  },

  async createPilotEvaluation(payload: PilotEvaluationCreate): Promise<PilotEvaluationRead> {
    const { data } = await apiClient.post<PilotEvaluationRead>(
      ENDPOINTS.DASHBOARD_PILOT_EVALUATIONS,
      payload
    );
    return data;
  },
};
