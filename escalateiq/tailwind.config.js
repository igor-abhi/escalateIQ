export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#8B5CF6",
          teal: "#8B5CF6",
          accent: "#3B82F6",
          dark: "#09090B",
          card: "#111113",
          card2: "#18181B",
          border: "rgba(255,255,255,0.06)",
          text: "#FAFAF9",
          muted: "#A1A1AA",
          dimmed: "#52525B",
          red: "#EF4444",
          amber: "#EAB308",
          orange: "#FB923C",
          violet: "#8B5CF6",
          surface: "#111113",
          overlay: "#1F1F23",
          elevated: "#27272A",
        }
      },
      fontFamily: {
        sans: ["DM Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.4s ease-out both",
        "slide-up": "slideUp 0.5s ease-out both",
        "scale-in": "scaleIn 0.2s ease-out both",
        "slide-right": "slideRight 0.4s ease-out both",
        "live-pulse": "livePulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "table-row": "tableRowIn 0.3s ease-out both",
        "count-up": "countUp 1s ease-out both",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: { "0%": { opacity: 0, transform: "translateY(16px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        scaleIn: { "0%": { opacity: 0, transform: "scale(0.96)" }, "100%": { opacity: 1, transform: "scale(1)" } },
        slideRight: { "0%": { opacity: 0, transform: "translateX(-12px)" }, "100%": { opacity: 1, transform: "translateX(0)" } },
        livePulse: { "0%, 100%": { opacity: 1, transform: "scale(1)" }, "50%": { opacity: 0.4, transform: "scale(1.5)" } },
        tableRowIn: { "0%": { opacity: 0, transform: "translateX(6px)" }, "100%": { opacity: 1, transform: "translateX(0)" } },
        countUp: { "0%": { opacity: 0, transform: "translateY(8px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
      },
      backdropBlur: {
        xs: '2px',
      }
    }
  },
  plugins: []
}
