/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172b4d',
        brand: '#246b5e',
        mist: '#f5f7f7',
      },
      boxShadow: {
        card: '0 12px 35px rgba(23, 43, 77, 0.07)',
      },
    },
  },
  plugins: [],
};
