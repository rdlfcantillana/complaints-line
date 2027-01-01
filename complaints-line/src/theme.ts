// Design tokens for Línea de Quejas (app ciudadana).
// Fuente única de verdad para color, tipografía, espaciado, radios y elevación.
// Ningún componente debe escribir un color literal: todo sale de la paleta
// activa (clara u oscura) definida aquí.
//
// Identidad: cívica y de confianza. Petróleo profundo como color de marca,
// amarillo maravilla como único acento, superficies de papel cálido.
// La tipografía es la del sistema (SF Pro en iOS, Roboto en Android) para que
// la app se sienta nativa; la jerarquía se logra con peso, tamaño y tracking.

import type { ComplaintStatus } from './types';

export interface StatusTone {
  color: string;
  backgroundColor: string;
  dotColor: string;
}

export interface Palette {
  background: string;
  surface: string;
  surfaceMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  accent: string;
  accentPressed: string;
  accentSoft: string;
  accentInk: string;
  onAccent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderStrong: string;
  danger: string;
  dangerPressed: string;
  dangerBg: string;
  onDanger: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  info: string;
  infoBg: string;
  disabled: string;
  overlay: string;
  shadow: string;
  status: Record<ComplaintStatus, StatusTone>;
}

export interface PaletteInput extends Omit<Palette, 'status'> {
  statusPendingDot: string;
  statusProgressDot: string;
  statusDoneDot: string;
  statusCancelledDot: string;
}

function buildPalette(p: PaletteInput): Palette {
  return {
    background: p.background,
    surface: p.surface,
    surfaceMuted: p.surfaceMuted,
    primary: p.primary,
    primaryPressed: p.primaryPressed,
    primarySoft: p.primarySoft,
    onPrimary: p.onPrimary,
    accent: p.accent,
    accentPressed: p.accentPressed,
    accentSoft: p.accentSoft,
    accentInk: p.accentInk,
    onAccent: p.onAccent,
    textPrimary: p.textPrimary,
    textSecondary: p.textSecondary,
    textMuted: p.textMuted,
    border: p.border,
    borderStrong: p.borderStrong,
    danger: p.danger,
    dangerPressed: p.dangerPressed,
    dangerBg: p.dangerBg,
    onDanger: p.onDanger,
    success: p.success,
    successBg: p.successBg,
    warning: p.warning,
    warningBg: p.warningBg,
    info: p.info,
    infoBg: p.infoBg,
    disabled: p.disabled,
    overlay: p.overlay,
    shadow: p.shadow,
    status: {
      PENDIENTE: {
        color: p.warning,
        backgroundColor: p.warningBg,
        dotColor: p.statusPendingDot,
      },
      EN_PROCESO: {
        color: p.info,
        backgroundColor: p.infoBg,
        dotColor: p.statusProgressDot,
      },
      REALIZADO: {
        color: p.success,
        backgroundColor: p.successBg,
        dotColor: p.statusDoneDot,
      },
      ANULADA: {
        color: p.textSecondary,
        backgroundColor: p.disabled,
        dotColor: p.statusCancelledDot,
      },
    },
  };
}

const lightBase: PaletteInput = {
  background: '#F4EFE4',
  surface: '#FFFDF8',
  surfaceMuted: '#EFE8DA',
  primary: '#0E4F52',
  primaryPressed: '#093B3E',
  primarySoft: '#DBEBE7',
  onPrimary: '#FFFFFF',
  accent: '#E8A21C',
  accentPressed: '#C9880F',
  accentSoft: '#FBEBCB',
  accentInk: '#8F5E07',
  onAccent: '#221A06',
  textPrimary: '#142321',
  textSecondary: '#4B5A55',
  textMuted: '#58665F',
  border: '#DDD5C3',
  borderStrong: '#8A8574',
  danger: '#A83824',
  dangerPressed: '#87291A',
  dangerBg: '#F9E4DE',
  onDanger: '#FFFFFF',
  success: '#1C6B45',
  successBg: '#DCEFE3',
  warning: '#8A5A00',
  warningBg: '#FBEBCB',
  info: '#0E4F52',
  infoBg: '#D9EAE7',
  disabled: '#E7DFCF',
  overlay: 'rgba(10, 28, 27, 0.55)',
  shadow: '#0A2423',
  statusPendingDot: '#B0730B',
  statusProgressDot: '#147379',
  statusDoneDot: '#2E8A5B',
  statusCancelledDot: '#6B7773',
};

const darkBase: PaletteInput = {
  background: '#0D1615',
  surface: '#15211F',
  surfaceMuted: '#1D2C2A',
  primary: '#6DC9BD',
  primaryPressed: '#8DDAD1',
  primarySoft: '#173C3A',
  onPrimary: '#032220',
  accent: '#F0B345',
  accentPressed: '#D99A2C',
  accentSoft: '#3B2C0C',
  accentInk: '#F0B345',
  onAccent: '#251A04',
  textPrimary: '#EEF3EE',
  textSecondary: '#A9B7B1',
  textMuted: '#8B9A94',
  border: '#2B3936',
  borderStrong: '#6E7F7A',
  danger: '#F58B79',
  dangerPressed: '#FFB3A6',
  dangerBg: '#3A1813',
  onDanger: '#2B0703',
  success: '#7AD3A0',
  successBg: '#143325',
  warning: '#F3C15E',
  warningBg: '#3A2B0B',
  info: '#8FD8CF',
  infoBg: '#123C3A',
  disabled: '#233230',
  overlay: 'rgba(2, 10, 10, 0.65)',
  shadow: '#000000',
  statusPendingDot: '#F0B345',
  statusProgressDot: '#5CC0B4',
  statusDoneDot: '#5DC48A',
  statusCancelledDot: '#71807B',
};

export const lightColors: Palette = buildPalette(lightBase);
export const darkColors: Palette = buildPalette(darkBase);

// Paleta clara por defecto: los módulos puros (lib/status.ts y tests) la usan
// cuando no hay un ThemeProvider disponible.
export const colors: Palette = lightColors;

// Escala 4/8.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

// Regla de radios: controles (botones, inputs) = md; tarjetas y modales = lg;
// hojas inferiores y panel héroe = xl; píldoras (badges, FAB) = pill.
export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

// Escala tipográfica (sistema nativo).
export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
} as const;

export const lineHeight = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 26,
  xl: 28,
  xxl: 34,
  display: 40,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '600',
  bold: '700',
  heavy: '800',
} as const;

export const letterSpacing = {
  display: -0.8,
  title: -0.3,
  normal: 0,
  label: 0.2,
} as const;

// Targets táctiles cómodos (mínimo 48, WCAG 2.5.5 pide 44).
export const touchTarget = 48;
export const controlHeight = 52;

// Sombras con tinte petróleo (nunca negro puro en tema claro).
export const elevations = {
  card: {
    shadowColor: '#0A2423',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 1,
  },
  raised: {
    shadowColor: '#0A2423',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 4,
  },
  fab: {
    shadowColor: '#0A2423',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  sheet: {
    shadowColor: '#0A2423',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 16,
  },
} as const;

export const theme = {
  colors,
  spacing,
  radius,
  fontSize,
  lineHeight,
  fontWeight,
  letterSpacing,
  touchTarget,
  controlHeight,
  elevations,
};

export default theme;
