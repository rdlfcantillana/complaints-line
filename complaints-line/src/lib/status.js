import { colors } from '../theme.js';

const STATUS_LABELS = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  REALIZADO: 'Realizado',
};

export function getStatusPresentation(status) {
  const label = String(status ?? '').trim();
  const palette = colors.status[label];

  if (!label || !palette || !STATUS_LABELS[label]) {
    return {
      label: 'Sin estado',
      color: colors.textSecondary,
      backgroundColor: colors.border,
    };
  }

  return {
    label: STATUS_LABELS[label],
    color: palette.color,
    backgroundColor: palette.backgroundColor,
  };
}
