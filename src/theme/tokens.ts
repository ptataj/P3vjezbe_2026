export const themeTokens = {
  light: {
    canvas: '#F4F9F9',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceMuted: '#E8F1F1',
    text: '#173033',
    textSecondary: '#52696B',
    border: '#D5E3E4',
    accent: '#85CED1',
    onAccent: '#163638',
    accentText: '#23696B',
    input: '#FFFFFF',
    focus: '#23696B',
    danger: '#A93226',
    dangerSurface: '#FDE9E7',
    success: '#176B45',
    successSurface: '#E4F4EB',
    warning: '#805600',
    warningSurface: '#FFF2D4',
    disabled: '#E4ECEC',
    disabledText: '#52696B',
    overlay: 'rgba(13, 30, 32, 0.55)',
    shadow: '#173033',
  },
  dark: {
    canvas: '#0D1718',
    surface: '#142223',
    surfaceRaised: '#1B2C2D',
    surfaceMuted: '#243738',
    text: '#E8F4F4',
    textSecondary: '#A7BDBE',
    border: '#34494A',
    accent: '#85CED1',
    onAccent: '#163638',
    accentText: '#9DE4E7',
    input: '#102021',
    focus: '#9DE4E7',
    danger: '#FF938A',
    dangerSurface: '#3D1D1B',
    success: '#83D8AA',
    successSurface: '#153629',
    warning: '#FFD278',
    warningSurface: '#3B2D15',
    disabled: '#273839',
    disabledText: '#A7BDBE',
    overlay: 'rgba(0, 0, 0, 0.72)',
    shadow: '#000000',
  },
} as const;

export type ColorScheme = keyof typeof themeTokens;
export type ThemeTokens = (typeof themeTokens)[ColorScheme];
export type ThemeColor = keyof ThemeTokens;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

function linearize(channel: number) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(color: string) {
  const hex = color.replace('#', '');
  if (!/^[\da-f]{6}$/i.test(hex)) return null;
  const red = linearize(parseInt(hex.slice(0, 2), 16));
  const green = linearize(parseInt(hex.slice(2, 4), 16));
  const blue = linearize(parseInt(hex.slice(4, 6), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground: string, background: string) {
  const foregroundLuminance = luminance(foreground);
  const backgroundLuminance = luminance(background);
  if (foregroundLuminance === null || backgroundLuminance === null) return null;
  const brightest = Math.max(foregroundLuminance, backgroundLuminance);
  const darkest = Math.min(foregroundLuminance, backgroundLuminance);
  return (brightest + 0.05) / (darkest + 0.05);
}
