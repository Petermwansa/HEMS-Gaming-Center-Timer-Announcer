/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        bg: '#05050A',
        surface: '#12121C',
        'surface-2': '#1C1C2A',
        line: '#2A2A3D',
        muted: '#8A8AA3',
        neon: {
          green: '#39FF88',
          cyan: '#00E5FF',
          pink: '#FF2E88',
          orange: '#FF9F1C',
          purple: '#9D4EDD',
          red: '#FF3B5C',
        },
      },
      fontFamily: {
        display: ['Orbitron_900Black'],
        heading: ['Orbitron_700Bold'],
        digits: ['Orbitron_500Medium'],
        'digits-light': ['Orbitron_400Regular'],
      },
    },
  },
  plugins: [],
};