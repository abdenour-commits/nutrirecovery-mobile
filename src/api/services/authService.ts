import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import {
  ChangePasswordRequest,
  DevTokenRequest,
  LoginRequest,
  ProfileCreate,
  ProfileRead,
  ProfileUpdate,
  SeasonCreate,
  SeasonRead,
  SignupRequest,
  TeamCreate,
  TeamMembershipCreate,
  TeamMembershipRead,
  TeamRead,
  TokenResponse,
  TokenResponsePayload,
} from '@/types/api';

function normalizeTokenResponse(data: TokenResponsePayload): TokenResponse {
  const profile = data.profile ?? data.user;
  if (!profile) {
    throw new Error('استجابة المصادقة لا تحتوي على بيانات الملف الشخصي');
  }
  return { ...data, profile };
}

export const authService = {
  async issueDevToken(payload: DevTokenRequest): Promise<TokenResponse> {
    const { data } = await apiClient.post<TokenResponsePayload>(ENDPOINTS.AUTH_TOKEN_DEV, payload);
    return normalizeTokenResponse(data);
  },

  async createProfile(payload: ProfileCreate): Promise<ProfileRead> {
    const { data } = await apiClient.post<ProfileRead>(ENDPOINTS.AUTH_PROFILES, payload);
    return data;
  },

  async getMe(): Promise<ProfileRead> {
    const { data } = await apiClient.get<ProfileRead>(ENDPOINTS.AUTH_ME);
    return data;
  },

  async updateMe(payload: ProfileUpdate): Promise<ProfileRead> {
    const { data } = await apiClient.patch<ProfileRead>(ENDPOINTS.AUTH_ME, payload);
    return data;
  },

  async createTeam(payload: TeamCreate): Promise<TeamRead> {
    const { data } = await apiClient.post<TeamRead>(ENDPOINTS.AUTH_TEAMS, payload);
    return data;
  },

  async listTeams(): Promise<TeamRead[]> {
    const { data } = await apiClient.get<TeamRead[]>(ENDPOINTS.AUTH_TEAMS);
    return data;
  },

  async createSeason(payload: SeasonCreate): Promise<SeasonRead> {
    const { data } = await apiClient.post<SeasonRead>(ENDPOINTS.AUTH_SEASONS, payload);
    return data;
  },

  async addMembership(payload: TeamMembershipCreate): Promise<TeamMembershipRead> {
    const { data } = await apiClient.post<TeamMembershipRead>(ENDPOINTS.AUTH_MEMBERSHIPS, payload);
    return data;
  },

  async listTeamPlayers(teamId: string): Promise<ProfileRead[]> {
    const { data } = await apiClient.get<ProfileRead[]>(ENDPOINTS.AUTH_TEAM_PLAYERS(teamId));
    return data;
  },

  // Live backend extended auth endpoints
  async login(payload: LoginRequest): Promise<TokenResponse> {
    const { data } = await apiClient.post<TokenResponsePayload>(ENDPOINTS.AUTH_LOGIN, payload);
    return normalizeTokenResponse(data);
  },

  async signup(payload: SignupRequest): Promise<TokenResponse> {
    const { data } = await apiClient.post<TokenResponsePayload>(ENDPOINTS.AUTH_SIGNUP, payload);
    return normalizeTokenResponse(data);
  },

  async checkUsername(username: string): Promise<{ username: string; available: boolean }> {
    const { data } = await apiClient.get<{ username: string; available: boolean }>(
      ENDPOINTS.AUTH_CHECK_USERNAME,
      { params: { username } }
    );
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post(ENDPOINTS.AUTH_LOGOUT);
  },

  async changePassword(payload: ChangePasswordRequest): Promise<unknown> {
    const { data } = await apiClient.post(ENDPOINTS.AUTH_CHANGE_PASSWORD, payload);
    return data;
  },
};
