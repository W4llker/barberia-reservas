// Paleta y tipografía compartidas con la SPA web y los mockups (docs/mockups).
export const colors = {
  navy: '#121E2E',
  red: '#AC1F2B',
  grey: '#E6E7E8',
  light: '#F5F6F8',
  border: '#C8CBD0',
  dark: '#3C3C3C',
  mid: '#8C8C8C',
  white: '#FFFFFF',
  green: '#2E7D32',
  amber: '#E68C00',
  greenBg: '#E8F5E9',
};

export const estadoColor: Record<string, string> = {
  pendiente: colors.amber,
  confirmada: colors.green,
  atendida: colors.mid,
  cancelada: '#787878',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 };
export const radius = { sm: 6, md: 8, lg: 12 };
