/**
 * NutriRecovery Performance Visual Identity Tokens
 * Aligned with the reference web platform (#22141A / #2A0C16 / Gold #EAB308 / #FACC15)
 */
export const colors = {
  // Primary backgrounds
  bgPrimary: '#22141A',
  bgDeep: '#1B1015',
  bgWebsitePrimary: '#2A0C16',
  bgWebsiteSecondary: '#38121E',

  // Card surfaces & glassmorphism
  surfaceCard: 'rgba(56, 18, 30, 0.72)',
  surfaceGlass: 'rgba(255, 255, 255, 0.05)',
  surfaceGlassStrong: 'rgba(255, 255, 255, 0.09)',
  surfaceElevated: '#2D1620',
  surfacePlum: '#331420',

  // Crimson & plum gradients
  gradientHeroStart: '#5E182B',
  gradientHeroMid: '#38121E',
  gradientHeroEnd: '#1B1015',
  gradientGoldStart: '#FACC15',
  gradientGoldEnd: '#C5A028',

  // Accents
  gold: '#EAB308',
  goldBright: '#FACC15',
  goldMuted: 'rgba(234, 179, 8, 0.16)',
  goldBorder: 'rgba(250, 204, 21, 0.35)',

  // Typography
  textPrimary: '#FFFFFF',
  textSecondary: '#A8949B',
  textMuted: '#C7B8BD',

  // Borders
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  borderPink: 'rgba(255, 192, 203, 0.10)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',

  // Semantic statuses
  success: '#22C55E',
  successBg: 'rgba(34, 197, 94, 0.14)',
  warning: '#F59E0B',
  warningBg: 'rgba(245, 158, 11, 0.14)',
  caution: '#FB923C',
  cautionBg: 'rgba(251, 146, 60, 0.14)',
  danger: '#EF4444',
  dangerBg: 'rgba(239, 68, 68, 0.15)',
  info: '#38BDF8',
  infoBg: 'rgba(56, 189, 248, 0.14)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  fontArabicRegular: 'Cairo_400Regular',
  fontArabicMedium: 'Cairo_500Medium',
  fontArabicSemiBold: 'Cairo_600SemiBold',
  fontArabicBold: 'Cairo_700Bold',
  fontArabicExtraBold: 'Cairo_800ExtraBold',
  fontLatinRegular: 'Inter_400Regular',
  fontLatinSemiBold: 'Inter_600SemiBold',
  fontLatinBold: 'Inter_700Bold',
} as const;
