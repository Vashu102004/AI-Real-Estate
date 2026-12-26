/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ivory: '#F7F6F2',
        lightbg: '#F4F6F8',
        navy: {
          950: '#101D35',
          900: '#192C4A',
          800: '#223A5E',
          700: '#2D4B76',
          100: '#E6ECF5',
          50: '#F2F5FA',
        },
        gold: {
          600: '#B08D52',
          500: '#C6A46A',
          400: '#D4B785',
          200: '#E8D7B5',
          100: '#F5ECDA',
          50: '#FBF7EE',
        },
        brand: {
          50: '#FBF7EE',
          100: '#F5ECDA',
          200: '#E8D7B5',
          500: '#C6A46A',
          600: '#192C4A',
          700: '#101D35',
          800: '#101D35',
          900: '#0B1426',
        },
        ink: {
          950: '#101D35',
          900: '#172033',
          800: '#263248',
          700: '#344054',
          600: '#475467',
          500: '#667085',
          400: '#98A2B3',
        },
        surface: {
          50: '#F7F6F2',
          100: '#EFECE4',
          200: '#E5E1D8',
        },
        amberwarm: {
          50: '#FBF7EE',
          100: '#F5ECDA',
          600: '#B08D52',
          700: '#8F6F3B',
        },
      },
      boxShadow: {
        soft: '0 6px 24px -4px rgba(16, 29, 53, 0.06), 0 1px 4px 0 rgba(16, 29, 53, 0.03)',
        elevated: '0 20px 48px -12px rgba(16, 29, 53, 0.14), 0 4px 16px -2px rgba(16, 29, 53, 0.05)',
        glass: '0 12px 36px -8px rgba(16, 29, 53, 0.12)',
        gold: '0 8px 24px -6px rgba(198, 164, 106, 0.35)',
      },
    },
  },
  plugins: [],
};
