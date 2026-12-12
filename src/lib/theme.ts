// Colors & fonts used from JavaScript (SVG strokes, shadows, icons).
// Keep these in sync with tailwind.config.js.
export const colors = {
  bg: '#05050A',
  surface: '#12121C',
  surface2: '#1C1C2A',
  line: '#2A2A3D',
  muted: '#8A8AA3',
  text: '#FFFFFF',
  green: '#39FF88',
  cyan: '#00E5FF',
  pink: '#FF2E88',
  orange: '#FF9F1C',
  purple: '#9D4EDD',
  red: '#FF3B5C',
} as const;

export const fonts = {
  display: 'Orbitron_900Black',
  heading: 'Orbitron_700Bold',
  digits: 'Orbitron_500Medium',
  digitsLight: 'Orbitron_400Regular',
} as const;

/** Neon glow (React Native supports the CSS boxShadow syntax). */
export const glow = (color: string, radius = 24, opacity = 0.55) => {
  const hex = Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0');
  return { boxShadow: `0px 0px ${radius}px ${color}${hex}` };
};