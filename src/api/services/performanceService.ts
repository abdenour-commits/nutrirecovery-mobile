import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  MatchCreate,
  MatchRead,
  PerformanceTestCreate,
  PerformanceTestRead,
  SeasonDigitalFile,
  TrainingSessionCreate,
  TrainingSessionRead,
  VideoAnalysisCreate,
  VideoAnalysisRead,
} from '@/types/api';

export const performanceService = {
  async logTrainingSession(payload: TrainingSessionCreate): Promise<TrainingSessionRead> {
    const { data } = await apiClient.post<TrainingSessionRead>(
      ENDPOINTS.PERFORMANCE_SESSIONS,
      payload
    );
    return data;
  },

  async createMatch(payload: MatchCreate): Promise<MatchRead> {
    const { data } = await apiClient.post<MatchRead>(ENDPOINTS.PERFORMANCE_MATCHES, payload);
    return data;
  },

  async recordPerformanceTest(payload: PerformanceTestCreate): Promise<PerformanceTestRead> {
    const { data } = await apiClient.post<PerformanceTestRead>(
      ENDPOINTS.PERFORMANCE_TESTS,
      payload
    );
    return data;
  },

  async createVideoAnalysis(payload: VideoAnalysisCreate): Promise<VideoAnalysisRead> {
    const { data } = await apiClient.post<VideoAnalysisRead>(
      ENDPOINTS.PERFORMANCE_VIDEOS,
      payload
    );
    return data;
  },

  async getSeasonDigitalFile(
    playerId: string,
    seasonId?: string | null
  ): Promise<SeasonDigitalFile> {
    const { data } = await apiClient.get<SeasonDigitalFile>(
      ENDPOINTS.PERFORMANCE_SEASON_FILE(playerId),
      {
        params: seasonId ? { season_id: seasonId } : undefined,
      }
    );
    return data;
  },
};
