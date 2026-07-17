// FAN ANIME Design Tokens

// Mirrors globals.css exactly so the mobile app looks identical to the web app

export const Colors = {
  background: '#1A1D23',
  backgroundAlt: '#141619',
  foreground: '#FFFFFF',
  foregroundMuted: '#A0A8B8',
  primary: '#FF6B1A',
  primaryHover: '#FF8A3A',
  primaryDim: 'rgba(255, 107, 26, 0.15)',
  secondary: '#FFD166',
  surface: '#242830',
  surfaceHover: '#2E3340',
  surfaceCard: '#1E2128',
  border: 'rgba(255,255,255,0.07)',
  borderHover: 'rgba(255,255,255,0.15)',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const Radius = {
  card: 14,
  pill: 50,
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  xxl: 32,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  hero: 36,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};
