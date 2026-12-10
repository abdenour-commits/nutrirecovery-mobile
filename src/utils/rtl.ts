import { I18nManager } from 'react-native';

/**
 * Enforce Arabic RTL layout on startup.
 * Note: On native iOS/Android, forceRTL(true) persists for subsequent launches
 * if not already active; we also apply explicit RTL styles in components so
 * layout renders identically in RTL on first launch without requiring a restart.
 */
export function ensureArabicRTL(): void {
  if (!I18nManager.isRTL) {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  }
}

export const rtlTextAlign = {
  textAlign: 'right' as const,
  writingDirection: 'rtl' as const,
};

export const rtlRow = {
  flexDirection: (I18nManager.isRTL ? 'row' : 'row-reverse') as 'row' | 'row-reverse',
};
