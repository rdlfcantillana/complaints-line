import { colors } from '../theme.js';

const STATUS_LABELS = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  REALIZADO: 'Realizado',
  ANULADA: 'Anulada',
};

const CANCEL_REASON_LABELS = {
  DUPLICADA: 'Duplicada',
  NO_PROCEDE: 'No procede',
  FUERA_DE_ALCANCE: 'Fuera de alcance',
  RETIRADA_POR_CIUDADANO: 'Retirada por el ciudadano',
  OTRO: 'Otro',
};

export function cancelReasonLabel(reason) {
  const key = String(reason ?? '').trim();
  return CANCEL_REASON_LABELS[key] || CANCEL_REASON_LABELS.OTRO;
}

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
