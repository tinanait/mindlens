/**
 * Design tokens for Teen Content Guardian mobile app.
 * Dark-themed, minimal system with semantic tokens.
 */
export const colors = {
  // Background
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceElevated: '#242424',
  card: '#1E1E1E',

  // Primary accent
  primary: '#4ECDC4',
  primaryMuted: 'rgba(78, 205, 196, 0.15)',

  // Semantic
  success: '#2ECC71',
  danger: '#E74C3C',
  warning: '#F39C12',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#666666',

  // Border
  border: '#2A2A2A',
  borderLight: '#333333',

  // Status dots
  dotActive: '#2ECC71',
  dotInactive: '#E74C3C',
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

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodySmall: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 11, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '600' as const },
  tabLabel: { fontSize: 10, fontWeight: '500' as const },
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 16,
  full: 9999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
} as const;
