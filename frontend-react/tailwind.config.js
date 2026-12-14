/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        sentinel: {
          bg: "#0a0a0f",
          surface: "#14141d",
          surfaceHover: "#1b1b26",
          accent: "#0ea5e9",       // Primary Sky Blue
          violet: "#8B5CF6",       // Secondary Violet
          accentGlow: "rgba(14, 165, 233, 0.15)",
          violetGlow: "rgba(139, 92, 246, 0.15)",
          border: "rgba(255, 255, 255, 0.08)",
          borderHover: "rgba(255, 255, 255, 0.16)",
          borderAccent: "rgba(14, 165, 233, 0.35)",
          muted: "#94a3b8",
          darkMuted: "#64748b",
        },
      },
      fontFamily: {
        heading: ["'Cabinet Grotesk'", "Syne", "Inter", "-apple-system", "sans-serif"],
        body: ["Satoshi", "Inter", "-apple-system", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: {
        widestTechnical: "0.2em",
      },
      backgroundImage: {
        'gradient-radial-mesh': 'radial-gradient(var(--tw-gradient-stops))',
        'cta-gradient': 'linear-gradient(135deg, #0ea5e9 0%, #8B5CF6 50%, #0ea5e9 100%)',
      },
      backgroundSize: {
        '200%': '200% 200%',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        gradientShift: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        revealUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floating: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 4s ease infinite',
        'gradient-shift': 'gradientShift 3s ease infinite',
        'reveal-up': 'revealUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        floating: 'floating 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
