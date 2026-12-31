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

export function getStatusPresentation(status, palette = colors) {
  const label = String(status ?? '').trim();
  const statusPalette = palette && palette.status ? palette.status : colors.status;
  const entry = statusPalette[label];

  if (!label || !entry || !STATUS_LABELS[label]) {
    return {
      label: 'Sin estado',
      color: palette.textSecondary,
      backgroundColor: palette.border,
      dotColor: palette.textSecondary,
    };
  }

  return {
    label: STATUS_LABELS[label],
    color: entry.color,
    backgroundColor: entry.backgroundColor,
    dotColor: entry.dotColor || entry.color,
  };
}
