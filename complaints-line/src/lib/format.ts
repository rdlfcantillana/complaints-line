function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDate(iso: unknown): string {
  if (typeof iso !== 'string' && typeof iso !== 'number') return '';
  if (iso === '') return '';

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());

  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function formatCoordinates(lat: unknown, lon: unknown): string | null {
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return `${lat}, ${lon}`;
}

export function fullName(
  { name, lastname }: { name?: unknown; lastname?: unknown } = {},
): string {
  const first = typeof name === 'string' ? name.trim() : '';
  const last = typeof lastname === 'string' ? lastname.trim() : '';
  return `${first} ${last}`.trim();
}
