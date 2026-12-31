const palette = {
  background: '#F7F8FA',
  surface: '#FFFFFF',
  primary: '#1D4ED8',
  primaryPressed: '#1E40AF',
  onPrimary: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  border: '#D1D5DB',
  danger: '#B91C1C',
  dangerBg: '#FEE2E2',
  warning: '#92400E',
  warningBg: '#FEF3C7',
  success: '#166534',
  successBg: '#DCFCE7',
  disabled: '#E5E7EB',
  overlay: 'rgba(17, 24, 39, 0.5)',
};

export const colors = {
  ...palette,
  status: {
    PENDIENTE: { color: '#92400E', backgroundColor: '#FEF3C7' },
    EN_PROCESO: { color: '#1D4ED8', backgroundColor: '#DBEAFE' },
    REALIZADO: { color: '#166534', backgroundColor: '#DCFCE7' },
    ANULADA: {
      color: palette.textSecondary,
      backgroundColor: palette.disabled,
    },
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
};

export const fontWeight = {
  regular: '400',
  medium: '600',
  bold: '700',
};

export const touchTarget = 44;
export const controlHeight = 48;

export const theme = {
  colors,
  spacing,
  radius,
  fontSize,
  fontWeight,
  touchTarget,
  controlHeight,
};

export default theme;
