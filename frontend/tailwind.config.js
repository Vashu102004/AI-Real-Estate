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
        ivory: '#F8F6F1',
        lightbg: '#F4F6F8',
        navy: {
          950: '#0C172A',
          900: '#162540',
          800: '#203558',
          700: '#2B4670',
          100: '#E6ECF5',
          50: '#F2F5FA',
        },
        gold: {
          600: '#A98A50',
          500: '#C2A265',
          400: '#D1B57D',
          200: '#E6D5B3',
          100: '#F4ECDA',
          50: '#FBF7EE',
        },
        brand: {
          50: '#FBF7EE',
          100: '#F4ECDA',
          200: '#E6D5B3',
          500: '#C2A265',
          600: '#162540',
          700: '#0C172A',
          800: '#0C172A',
          900: '#08101E',
        },
        ink: {
          950: '#0C172A',
          900: '#172033',
          800: '#263248',
          700: '#344054',
          600: '#475467',
          500: '#667085',
          400: '#98A2B3',
        },
        surface: {
          50: '#F8F6F1',
          100: '#EFECE4',
          200: '#E5E1D8',
        },
        amberwarm: {
          50: '#FBF7EE',
          100: '#F4ECDA',
          600: '#A98A50',
          700: '#8B6E3A',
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
