/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: '#08090A',
        'canvas-soft': '#0F1011',
        surface: '#0F1011',
        'surface-2': '#141516',
        fg: '#F7F8F8',
        body: '#D0D6E0',
        muted: '#8A8F98',
        'muted-subtle': '#62666D',
        border: 'rgba(255,255,255,0.08)',
        'border-strong': 'rgba(255,255,255,0.14)',
        accent: {
          DEFAULT: '#7170FF',
          hover: '#828FFF',
          light: 'rgba(113,112,255,0.14)',
        },
        success: '#68CC58',
        error: '#EB5757',
      },
      fontFamily: {
        display: ['var(--font-inter)', 'Inter Variable', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        body: ['var(--font-inter)', 'Inter Variable', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['Berkeley Mono', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '12px',
        '2xl': '16px',
      },
      borderColor: {
        DEFAULT: 'rgba(255,255,255,0.08)',
      },
      divideColor: {
        DEFAULT: 'rgba(255,255,255,0.08)',
      },
      boxShadow: {
        card: 'none',
        lifted: '0px 4px 24px rgba(0,0,0,0.2)',
        cta: 'rgba(0,0,0,0) 0px 8px 2px 0px, rgba(0,0,0,0.01) 0px 5px 2px 0px, rgba(0,0,0,0.04) 0px 3px 2px 0px, rgba(0,0,0,0.07) 0px 1px 1px 0px, rgba(0,0,0,0.08) 0px 0px 1px 0px',
      },
      backgroundImage: {
        dot: "url('/assets/dots.svg')",
      },
      keyframes: {
        gradient: {
          "to": { backgroundPosition: "200% center" },
        },
      },
      animation: {
        gradient: "gradient 6s linear infinite",
      },
    },
  },
  corePlugins: {
    aspectRatio: false,
  },
  plugins: [
    require("tailwind-scrollbar")({ nocompatible: true }),
    require("@tailwindcss/aspect-ratio"),
  ],
};
