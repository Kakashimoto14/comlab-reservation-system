/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f1f5ff",
          100: "#e0e9ff",
          200: "#c2d3ff",
          300: "#94b0ff",
          400: "#6088ff",
          500: "#3565fb",
          600: "#1a4be8",
          700: "#143cc4",
          800: "#14329a",
          900: "#152c78"
        },
        ink: {
          700: "#1d2942",
          800: "#121b30",
          900: "#0b1222",
          950: "#070c18"
        },
        accent: "#d97706",
        success: "#0f766e",
        danger: "#b91c1c",
        warning: "#b45309"
      },
      fontFamily: {
        display: ["Archivo", "ui-sans-serif", "system-ui"],
        body: ["Manrope", "ui-sans-serif", "system-ui"]
      },
      borderRadius: {
        xl: "8px",
        "2xl": "10px",
        "3xl": "14px"
      },
      boxShadow: {
        soft: "0 1px 2px rgba(11, 18, 34, 0.05)"
      }
    }
  },
  plugins: []
};
