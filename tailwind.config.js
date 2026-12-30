import { fontFamily } from 'tailwindcss/defaultTheme'

export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          light: '#F7F4EE',
          DEFAULT: '#F7F4EE',
          warm: '#EFEBE2',
          recessed: '#EFEBE2',
          dark: '#141416',
          card: '#FCFBF8'
        },
        ink: {
          primary: '#18181B',
          secondary: '#52504A',
          muted: '#736E66',
          hairline: 'rgba(24, 24, 27, 0.10)',
        },
        arena: {
          bg: '#141416',
          surface: '#1C1C1F',
          raised: '#26262A',
          text: '#EFECE6',
          secondary: '#A6A29A',
          muted: '#858179',
        },
        primary: {
          50: '#FDF8F2',
          100: '#F8E8D4',
          DEFAULT: '#18181B',
          light: '#27272A',
          dark: '#141416',
          charcoal: '#18181B',
        },
        accent: {
          amber: '#B45309',
          gold: '#B45309',
          ochre: '#B45309',
          vermilion: '#C2410C',
          emerald: '#15803D',
          mint: '#4CC38A',
          blue: '#1D4ED8',
          crimson: '#B91C1C'
        },
        border: {
          subtle: 'rgba(24, 24, 27, 0.10)',
          medium: 'rgba(24, 24, 27, 0.18)'
        }
      },
      fontFamily: {
        sans: ['Inter', ...fontFamily.sans],
        heading: ['Outfit', ...fontFamily.sans],
        body: ['Inter', ...fontFamily.sans],
        mono: ['"JetBrains Mono"', ...fontFamily.mono]
      },
      opacity: {
        12: '0.12',
        14: '0.14',
        18: '0.18',
        35: '0.35',
        45: '0.45',
        55: '0.55',
        65: '0.65',
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(24, 24, 27, 0.05)',
        'premium': '0 4px 12px -2px rgba(24, 24, 27, 0.06), 0 1px 3px 0 rgba(24, 24, 27, 0.04)',
        'elevated': '0 12px 28px -8px rgba(24, 24, 27, 0.10)',
      }
    },
  },
  plugins: [],
}
