import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { ProfileRead } from '@/types/api';

const TOKEN_KEY = 'nr_access_token';
const REFRESH_KEY = 'nr_refresh_token';
const DEV_USER_ID_KEY = 'nr_dev_user_id';
const PROFILE_KEY = 'nr_profile_cache';
const SELECTED_TEAM_KEY = 'nr_selected_team_id';
const SELECTED_PLAYER_KEY = 'nr_selected_player_id';

async function setSecureValue(key: string, value: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (value === null) {
      await AsyncStorage.removeItem(key);
    } else {
      await AsyncStorage.setItem(key, value);
    }
    return;
  }
  if (value === null) {
    await SecureStore.deleteItemAsync(key);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getSecureValue(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function setJsonValue(key: string, value: unknown): Promise<void> {
  const serialized = value === undefined || value === null ? undefined : JSON.stringify(value);
  if (serialized === undefined) {
    await AsyncStorage.removeItem(key);
    return;
  }
  await AsyncStorage.setItem(key, serialized);
}

export interface AuthState {
  isHydrated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  devUserId: string | null;
  profile: ProfileRead | null;
  selectedTeamId: string | null;
  selectedPlayerId: string | null;

  hydrate: () => Promise<void>;
  setSession: (params: {
    accessToken: string;
    refreshToken?: string | null;
    profile: ProfileRead;
    devUserId?: string | null;
  }) => Promise<void>;
  setDevUserId: (devUserId: string | null) => Promise<void>;
  updateProfile: (profile: ProfileRead) => Promise<void>;
  setSelectedTeamId: (teamId: string | null) => Promise<void>;
  setSelectedPlayerId: (playerId: string | null) => Promise<void>;
  clearSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isHydrated: false,
  accessToken: null,
  refreshToken: null,
  devUserId: null,
  profile: null,
  selectedTeamId: null,
  selectedPlayerId: null,

  hydrate: async () => {
    try {
      const [accessToken, refreshToken, devUserId, profileRaw, selectedTeamId, selectedPlayerId] =
        await Promise.all([
          getSecureValue(TOKEN_KEY),
          getSecureValue(REFRESH_KEY),
          AsyncStorage.getItem(DEV_USER_ID_KEY),
          AsyncStorage.getItem(PROFILE_KEY),
          AsyncStorage.getItem(SELECTED_TEAM_KEY),
          AsyncStorage.getItem(SELECTED_PLAYER_KEY),
        ]);

      let profile: ProfileRead | null = null;
      if (profileRaw) {
        try {
          profile = JSON.parse(profileRaw) as ProfileRead;
        } catch {
          profile = null;
        }
      }

      set({
        isHydrated: true,
        accessToken,
        refreshToken,
        devUserId,
        profile,
        selectedTeamId,
        selectedPlayerId: selectedPlayerId ?? profile?.id ?? null,
      });
    } catch {
      set({ isHydrated: true });
    }
  },

  setSession: async ({ accessToken, refreshToken = null, profile, devUserId = null }) => {
    await Promise.all([
      setSecureValue(TOKEN_KEY, accessToken),
      setSecureValue(REFRESH_KEY, refreshToken),
      setJsonValue(PROFILE_KEY, profile),
      devUserId
        ? AsyncStorage.setItem(DEV_USER_ID_KEY, devUserId)
        : AsyncStorage.removeItem(DEV_USER_ID_KEY),
    ]);

    const currentSelectedPlayer = get().selectedPlayerId;
    const nextSelectedPlayer =
      profile.role === 'player' ? profile.id : (currentSelectedPlayer ?? profile.id);
    await AsyncStorage.setItem(SELECTED_PLAYER_KEY, nextSelectedPlayer);

    set({
      accessToken,
      refreshToken,
      profile,
      devUserId,
      selectedPlayerId: nextSelectedPlayer,
    });
  },

  setDevUserId: async (devUserId) => {
    if (devUserId) {
      await AsyncStorage.setItem(DEV_USER_ID_KEY, devUserId);
    } else {
      await AsyncStorage.removeItem(DEV_USER_ID_KEY);
    }
    set({ devUserId });
  },

  updateProfile: async (profile) => {
    await setJsonValue(PROFILE_KEY, profile);
    set({ profile });
  },

  setSelectedTeamId: async (teamId) => {
    if (teamId) {
      await AsyncStorage.setItem(SELECTED_TEAM_KEY, teamId);
    } else {
      await AsyncStorage.removeItem(SELECTED_TEAM_KEY);
    }
    set({ selectedTeamId: teamId });
  },

  setSelectedPlayerId: async (playerId) => {
    if (playerId) {
      await AsyncStorage.setItem(SELECTED_PLAYER_KEY, playerId);
    } else {
      await AsyncStorage.removeItem(SELECTED_PLAYER_KEY);
    }
    set({ selectedPlayerId: playerId });
  },

  clearSession: async () => {
    await Promise.all([
      setSecureValue(TOKEN_KEY, null),
      setSecureValue(REFRESH_KEY, null),
      AsyncStorage.removeItem(DEV_USER_ID_KEY),
      AsyncStorage.removeItem(PROFILE_KEY),
      AsyncStorage.removeItem(SELECTED_TEAM_KEY),
      AsyncStorage.removeItem(SELECTED_PLAYER_KEY),
    ]);
    set({
      accessToken: null,
      refreshToken: null,
      devUserId: null,
      profile: null,
      selectedTeamId: null,
      selectedPlayerId: null,
    });
  },
}));
