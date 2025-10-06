/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [    "./src/**/*.{js,jsx,ts,tsx}",],
  darkMode: 'class',
 theme: {
  extend: {
    colors: {
      background: 'var(--background)', 
      foreground: 'var(--foreground)',
      card: 'var(--card)',
      cardForeground: 'var(--card-foreground)',
    }
  },
},
  plugins: [],
}

