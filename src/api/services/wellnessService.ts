import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  CheckinWithAlertsResponse,
  DailyCheckinCreate,
  DailyCheckinRead,
  FatigueAlertRead,
} from '@/types/api';

export const wellnessService = {
  async submitDailyCheckin(payload: DailyCheckinCreate): Promise<CheckinWithAlertsResponse> {
    const { data } = await apiClient.post<CheckinWithAlertsResponse>(
      ENDPOINTS.WELLNESS_CHECKINS,
      payload
    );
    return data;
  },

  async listCheckins(playerId: string): Promise<DailyCheckinRead[]> {
    const { data } = await apiClient.get<DailyCheckinRead[]>(
      ENDPOINTS.WELLNESS_CHECKINS_BY_PLAYER(playerId)
    );
    return data;
  },

  async listFatigueAlerts(playerId: string): Promise<FatigueAlertRead[]> {
    const { data } = await apiClient.get<FatigueAlertRead[]>(
      ENDPOINTS.WELLNESS_ALERTS_BY_PLAYER(playerId)
    );
    return data;
  },

  async acknowledgeAlert(alertId: string): Promise<FatigueAlertRead> {
    const { data } = await apiClient.post<FatigueAlertRead>(
      ENDPOINTS.WELLNESS_ALERT_ACKNOWLEDGE(alertId)
    );
    return data;
  },
};
