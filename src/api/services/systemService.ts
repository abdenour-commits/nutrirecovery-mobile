import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  AutomapTypescriptTypesResponse,
  AutomapVerifyResponse,
  HealthResponse,
} from '@/types/api';

export const systemService = {
  async getHealth(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>(ENDPOINTS.HEALTH);
    return data;
  },

  async verifyAutomap(): Promise<AutomapVerifyResponse> {
    const { data } = await apiClient.get<AutomapVerifyResponse>(ENDPOINTS.AUTOMAP_VERIFY);
    return data;
  },

  async reflectAutomap(): Promise<Record<string, unknown>> {
    const { data } = await apiClient.get<Record<string, unknown>>(ENDPOINTS.AUTOMAP_REFLECT);
    return data;
  },

  async getAutomapTypescriptTypes(): Promise<AutomapTypescriptTypesResponse> {
    const { data } = await apiClient.get<AutomapTypescriptTypesResponse>(
      ENDPOINTS.AUTOMAP_TYPESCRIPT_TYPES
    );
    return data;
  },
};
