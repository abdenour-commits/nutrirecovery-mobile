import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  DailyRecoveryPrescriptionRequest,
  ProtocolCategory,
  RecoveryPrescriptionRead,
  RecoveryProtocolCreate,
  RecoveryProtocolRead,
  RecoveryProtocolUpdate,
} from '@/types/api';

export const recoveryService = {
  async listProtocols(category?: ProtocolCategory | null): Promise<RecoveryProtocolRead[]> {
    const { data } = await apiClient.get<RecoveryProtocolRead[]>(ENDPOINTS.RECOVERY_PROTOCOLS, {
      params: category ? { category } : undefined,
    });
    return data;
  },

  async createProtocol(payload: RecoveryProtocolCreate): Promise<RecoveryProtocolRead> {
    const { data } = await apiClient.post<RecoveryProtocolRead>(
      ENDPOINTS.RECOVERY_PROTOCOLS,
      payload
    );
    return data;
  },

  async updateProtocol(
    protocolId: string,
    payload: RecoveryProtocolUpdate
  ): Promise<RecoveryProtocolRead> {
    const { data } = await apiClient.patch<RecoveryProtocolRead>(
      ENDPOINTS.RECOVERY_PROTOCOL_BY_ID(protocolId),
      payload
    );
    return data;
  },

  async generateDailyPrescription(
    payload: DailyRecoveryPrescriptionRequest
  ): Promise<RecoveryPrescriptionRead> {
    const { data } = await apiClient.post<RecoveryPrescriptionRead>(
      ENDPOINTS.RECOVERY_PRESCRIPTIONS_DAILY,
      payload
    );
    return data;
  },

  async listPlayerPrescriptions(playerId: string): Promise<RecoveryPrescriptionRead[]> {
    const { data } = await apiClient.get<RecoveryPrescriptionRead[]>(
      ENDPOINTS.RECOVERY_PRESCRIPTIONS_BY_PLAYER(playerId)
    );
    return data;
  },

  async completePrescription(prescriptionId: string): Promise<RecoveryPrescriptionRead> {
    const { data } = await apiClient.post<RecoveryPrescriptionRead>(
      ENDPOINTS.RECOVERY_PRESCRIPTION_COMPLETE(prescriptionId)
    );
    return data;
  },
};
