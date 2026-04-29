import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        tripsync: {
          forest: "#1B4332",
          ivory: "#FDF6EC",
          amber: "#F59E0B",
          slate: "#374151",
          mist: "#E8E3D8",
          moss: "#315843",
          sand: "#EADBC8",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)"],
        sans: ["var(--font-plus-jakarta)", "sans-serif"],
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top, rgba(245, 158, 11, 0.16), transparent 35%), linear-gradient(135deg, rgba(27, 67, 50, 0.95), rgba(49, 88, 67, 0.9))",
        "editorial-fade":
          "linear-gradient(180deg, rgba(253, 246, 236, 0.2), rgba(253, 246, 236, 1))",
      },
      boxShadow: {
        float: "0 28px 60px rgba(27, 67, 50, 0.16)",
        soft: "0 12px 30px rgba(27, 67, 50, 0.08)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      keyframes: {
        "fade-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(16px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        pulseline: {
          "0%, 100%": {
            opacity: "0.45",
          },
          "50%": {
            opacity: "1",
          },
        },
      },
      animation: {
        "fade-up": "fade-up 0.65s ease-out both",
        pulseline: "pulseline 2.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
