import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f7f6f2',
        ink: '#202724',
        muted: '#68716d',
        line: '#dedfd9',
        teal: { 50: '#effaf8', 100: '#d8f2ed', 600: '#127565', 700: '#0e6255', 800: '#104f47' },
      },
      boxShadow: { soft: '0 10px 30px rgba(31, 48, 43, 0.07)', panel: '0 2px 12px rgba(31, 48, 43, 0.06)' },
      borderRadius: { xl: '14px' },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config;
