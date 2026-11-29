export interface AccentColorOption {
  id: string;
  label: string;
  hex: string;
  hoverHex: string;
  activeHex: string;
  softBgLight: string;
  softBgDark: string;
}

export const ACCENT_COLORS: AccentColorOption[] = [
  {
    id: 'red',
    label: 'Rojo coral',
    hex: '#e53935',
    hoverHex: '#d32f2f',
    activeHex: '#c62828',
    softBgLight: 'rgba(229, 57, 53, 0.12)',
    softBgDark: 'rgba(239, 83, 80, 0.20)',
  },
  {
    id: 'blue',
    label: 'Azul',
    hex: '#3b82f6',
    hoverHex: '#2563eb',
    activeHex: '#1d4ed8',
    softBgLight: 'rgba(59, 130, 246, 0.12)',
    softBgDark: 'rgba(59, 130, 246, 0.20)',
  },
  {
    id: 'green',
    label: 'Verde',
    hex: '#22c55e',
    hoverHex: '#16a34a',
    activeHex: '#15803d',
    softBgLight: 'rgba(34, 197, 94, 0.14)',
    softBgDark: 'rgba(34, 197, 94, 0.20)',
  },
  {
    id: 'purple',
    label: 'Morado',
    hex: '#a855f7',
    hoverHex: '#9333ea',
    activeHex: '#7e22ce',
    softBgLight: 'rgba(168, 85, 247, 0.12)',
    softBgDark: 'rgba(168, 85, 247, 0.20)',
  },
  {
    id: 'orange',
    label: 'Naranja',
    hex: '#f97316',
    hoverHex: '#ea580c',
    activeHex: '#c2410c',
    softBgLight: 'rgba(249, 115, 22, 0.12)',
    softBgDark: 'rgba(249, 115, 22, 0.20)',
  },
  {
    id: 'cyan',
    label: 'Cian',
    hex: '#06b6d4',
    hoverHex: '#0891b2',
    activeHex: '#0e7490',
    softBgLight: 'rgba(6, 182, 212, 0.12)',
    softBgDark: 'rgba(6, 182, 212, 0.20)',
  },
];

export const DEFAULT_ACCENT_ID = 'red';

export function getAccentById(id: string): AccentColorOption {
  return ACCENT_COLORS.find((c) => c.id === id) ?? ACCENT_COLORS[0];
}
