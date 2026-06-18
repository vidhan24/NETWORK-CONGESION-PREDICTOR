/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        accent:  '#00D4FF',
        danger:  '#FF4D6D',
        success: '#00C48C',
        warn:    '#FFB830',
        dark:    '#0A0E1A',
        card:    '#111827',
        border:  '#1F2937',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in':    'fadeIn 0.5s ease-in-out',
        'slide-up':   'slideUp 0.4s ease-out',
        'glow':       'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        glow:    { '0%': { boxShadow: '0 0 5px #6C63FF40' }, '100%': { boxShadow: '0 0 20px #6C63FF80, 0 0 40px #6C63FF40' } },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
