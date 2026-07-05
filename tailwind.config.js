/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#eef2f9',
          100: '#d5dff0',
          200: '#aabfe1',
          300: '#7a99cc',
          400: '#4f74b8',
          500: '#2e56a0',
          600: '#1B3A6B',   // primary brand — deep university navy
          700: '#163060',
          800: '#102348',
          900: '#0a1730',
        },
        gold: {
          50:  '#fdf8ec',
          100: '#fbedca',
          200: '#f6d891',
          300: '#f0c050',
          400: '#e8a91e',
          500: '#C9A034',   // primary accent — royal gold
          600: '#a8831e',
          700: '#856615',
          800: '#634b0f',
          900: '#40300a',
        },
        surface: {
          DEFAULT: '#F5F7FA',
          card:    '#FFFFFF',
          border:  '#E2E8F0',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card:  '0 1px 4px 0 rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 16px 0 rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)',
        sidebar: '4px 0 24px 0 rgba(0,0,0,0.15)',
      },
      borderRadius: {
        xl2: '1rem',
        xl3: '1.5rem',
      },
    },
  },
  plugins: [],
}
