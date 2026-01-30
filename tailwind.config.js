/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1B5E20', // Dark Green
          light: '#2E7D32',
        },
        secondary: {
          DEFAULT: '#4CAF50', // Green
        },
        accent: {
          DEFAULT: '#0288D1', // Blue
        },
        success: '#2E7D32',
        warning: '#F9A825',
        error: '#C62828',
        background: '#F5F7FA',
      },
      fontFamily: {
        heading: ['Inter', 'Poppins', 'sans-serif'],
        body: ['Inter', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
