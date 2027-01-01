import { colors, type Palette, type StatusTone } from '../theme.ts';
import type { CancelReason, ComplaintStatus } from '../types';

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  REALIZADO: 'Realizado',
  ANULADA: 'Anulada',
};

const CANCEL_REASON_LABELS: Record<CancelReason, string> = {
  DUPLICADA: 'Duplicada',
  NO_PROCEDE: 'No procede',
  FUERA_DE_ALCANCE: 'Fuera de alcance',
  RETIRADA_POR_CIUDADANO: 'Retirada por el ciudadano',
  OTRO: 'Otro',
};

export function cancelReasonLabel(reason: unknown): string {
  const key = String(reason ?? '').trim();
  return (
    CANCEL_REASON_LABELS[key as CancelReason] || CANCEL_REASON_LABELS.OTRO
  );
}

export interface StatusPresentation {
  label: string;
  color: string;
  backgroundColor: string;
  dotColor: string;
}

export function getStatusPresentation(
  status: unknown,
  palette: Pick<Palette, 'textSecondary' | 'border' | 'status'> = colors,
): StatusPresentation {
  const label = String(status ?? '').trim() as ComplaintStatus;
  const statusPalette = palette && palette.status ? palette.status : colors.status;
  const entry: StatusTone | undefined = statusPalette[label];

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
