// ============================================================
// DESIGN SYSTEM — MÉTRICA DE GASTOS
// AGENTE 2 — UI Engineer
// Material Design 3 + Dark Mode First
// ============================================================

export const colors = {
  // Brand
  primary:        '#6C63FF',
  primaryVariant: '#8F88FF',
  secondary:      '#03DAC6',
  accent:         '#FF6584',

  // Backgrounds
  bg:         '#0F0F1A',
  bgCard:     '#1A1A2E',
  bgElevated: '#16213E',
  bgInput:    '#1E1E3A',

  // Text
  textPrimary:   '#F0F0FF',
  textSecondary: '#9999BB',
  textMuted:     '#5555AA',
  textInverse:   '#0F0F1A',

  // Feedback
  success: '#4CAF50',
  warning: '#FFC107',
  error:   '#F44336',
  info:    '#2196F3',

  // Borders
  border:       '#2A2A4A',
  borderLight:  '#3A3A5A',

  // Chart palette (distinct, accessible)
  chart: [
    '#6C63FF', '#FF6584', '#03DAC6',
    '#FFC107', '#4CAF50', '#FF9800',
    '#E91E63', '#00BCD4', '#8BC34A',
  ],
};

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  full: 999,
};

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, lineHeight: 36 },
  h2: { fontSize: 22, fontWeight: '700' as const, lineHeight: 30 },
  h3: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  h4: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 22 },
  small: { fontSize: 12, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 11, fontWeight: '600' as const, lineHeight: 16 },
  mono:  { fontSize: 13, fontWeight: '500' as const, lineHeight: 20 },
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
};
