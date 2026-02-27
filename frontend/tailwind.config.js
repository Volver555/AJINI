/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0bb5ff',
        secondary: '#3772ff',
      },
      fontFamily: {
        'sans': ['Exo 2', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

