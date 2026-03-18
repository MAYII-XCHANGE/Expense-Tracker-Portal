/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          light: "#10b981",
          main: "#059669",
          dark: "#047857",
        },
        fintech: {
          emerald: "#10b981",
          teal: "#14b8a6",
          slate: "#1e293b",
          navy: "#0f172a",
        },
        gradient: {
          fintech: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
          modern: "linear-gradient(135deg, #10b981 0%, #14b8a6 50%, #06b6d4 100%)",
          vibrant: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Segoe UI"', '"Roboto"', "system-ui", "sans-serif"],
        display: ['"Sora"', '"Inter"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xl": "1.75rem",
        "3xl": "2rem",
        "4xl": "2.5rem",
        "5xl": "3rem",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-in",
        "slide-in-up": "slideInUp 0.6s ease-out",
        "scale-in": "scaleIn 0.4s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        float: "float 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideInUp: {
          "0%": { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        pulseSoft: {
          "0%, 100%": { boxShadow: "0 0 15px rgba(16, 185, 129, 0.3)" },
          "50%": { boxShadow: "0 0 25px rgba(16, 185, 129, 0.5)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
      },
      boxShadow: {
        "emerald-lg": "0 20px 25px -5px rgba(16, 185, 129, 0.15)",
        "emerald-xl": "0 25px 50px -12px rgba(16, 185, 129, 0.25)",
      },
    },
  },
  plugins: [],
};
