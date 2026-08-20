/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#17161B',
          soft: '#2A2833',
        },
        paper: {
          DEFAULT: '#F6F2E9',
          dim: '#EDE7D8',
        },
        lime: {
          DEFAULT: '#C6F135',
          dim: '#9FC426',
        },
        coral: {
          DEFAULT: '#FF5A3C',
          dim: '#D6472C',
        },
        skyline: {
          DEFAULT: '#6E8CF2',
          dim: '#4C69D6',
        },
        line: 'rgba(23, 22, 27, 0.12)',
        'line-dark': 'rgba(246, 242, 233, 0.14)',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(23,22,27,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(23,22,27,0.06) 1px, transparent 1px)',
        'grid-dark': 'linear-gradient(rgba(246,242,233,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(246,242,233,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '28px 28px',
      },
      keyframes: {
        'ring-draw': {
          from: { strokeDashoffset: 'var(--ring-start)' },
          to: { strokeDashoffset: 'var(--ring-end)' },
        },
        'fade-up': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        'pin-drop': {
          '0%': { opacity: 0, transform: 'scale(0.6) rotate(-6deg)' },
          '100%': { opacity: 1, transform: 'scale(1) rotate(-2deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'pin-drop': 'pin-drop 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      },
    },
  },
  plugins: [],
}
