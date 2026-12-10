/** @type {import('tailwindcss').Config} */
export default {
  // كل ملفات المصدر، مش ملفين بس: اللوحات (ShopAdminPanel و CatalogAdminPanel
  // والمكوّنات) كلاساتها كانت مكتوبة وما بتتولّدش خالص، فكانت بتظهر بلا تنسيق.
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        tavila: {
          green: '#14532d',
          'green-soft': '#dcfce7',
          orange: '#f97316',
          'orange-dark': '#ea580c',
          'orange-light': '#fff0e5',
          bg: '#fffaf6',
          text: '#252525',
          muted: '#777777',
          border: '#f1e5dc',
        },
      },
      fontFamily: {
        tavila: ['Alexandria', 'sans-serif'],
      },
      boxShadow: {
        tavila: '0 8px 25px rgba(80, 45, 20, 0.07)',
      },
    },
  },
  plugins: [],
};
