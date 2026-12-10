import Constants from 'expo-constants';

const extraBaseUrl = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;

export const ENV = {
  API_BASE_URL: (
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    extraBaseUrl ||
    'https://wassim-memoire.vercel.app'
  ).replace(/\/+$/, ''),
  APP_ENV: process.env.EXPO_PUBLIC_APP_ENV || 'production',
  REQUEST_TIMEOUT_MS: 20000,
} as const;
