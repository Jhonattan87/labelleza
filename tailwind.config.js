/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        belleza: {
          50:  "#fdf2f8",
          100: "#fce7f3",
          200: "#fbcfe8",
          400: "#f472b6",
          500: "#ec4899",
          600: "#db2777",
          700: "#be185d",
          900: "#831843",
        }
      }
    },
  },
  plugins: [],
}