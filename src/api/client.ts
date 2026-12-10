import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ENV } from '@/config/env';
import { useAuthStore } from '@/store/authStore';

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(): Promise<string | null> {
  const { refreshToken, setSession, profile, clearSession } = useAuthStore.getState();
  if (!refreshToken) return null;

  try {
    const res = await axios.post(
      `${ENV.API_BASE_URL}/api/v1/auth/refresh`,
      { refresh_token: refreshToken },
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        timeout: ENV.REQUEST_TIMEOUT_MS,
      }
    );

    const newAccessToken = res.data?.access_token as string | undefined;
    const newRefreshToken = (res.data?.refresh_token as string | undefined) ?? refreshToken;
    const nextProfile = res.data?.profile ?? res.data?.user ?? profile;

    if (newAccessToken && nextProfile) {
      await setSession({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        profile: nextProfile,
      });
      return newAccessToken;
    }
    return null;
  } catch {
    await clearSession();
    return null;
  }
}

apiClient.interceptors.request.use((config) => {
  const { accessToken, devUserId } = useAuthStore.getState();
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if (devUserId && !config.headers['X-Dev-User-Id']) {
    config.headers['X-Dev-User-Id'] = devUserId;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetryableConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !originalConfig.url?.includes('/api/v1/auth/refresh') &&
      !originalConfig.url?.includes('/api/v1/auth/login') &&
      !originalConfig.url?.includes('/api/v1/auth/token/dev')
    ) {
      originalConfig._retry = true;
      if (!refreshPromise) {
        refreshPromise = attemptTokenRefresh().finally(() => {
          refreshPromise = null;
        });
      }
      const nextToken = await refreshPromise;
      if (nextToken) {
        originalConfig.headers.Authorization = `Bearer ${nextToken}`;
        return apiClient(originalConfig);
      }
    }

    return Promise.reject(error);
  }
);
