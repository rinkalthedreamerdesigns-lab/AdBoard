/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#EEF0F3',
        ink: '#0E1116',
        cobalt: '#2B3BFF',
        peach: '#FFB79A',
        body: '#3B4250',
        mute: '#4A5160',
        line: '#9AA1B0',
        fog: '#C9CED6',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        aurora: 'linear-gradient(165deg,#FFD9C7 0%,#E7D5FF 48%,#C9E6FF 100%)',
        wordmark: 'linear-gradient(100deg,#FF9E7A,#9B7BFF 50%,#4FB3FF)',
      },
      borderRadius: {
        arch: '999px 999px 28px 28px',
        'arch-sm': '999px 999px 18px 18px',
      },
      maxWidth: { site: '1240px' },
      keyframes: {
        float: { '50%': { transform: 'translateY(-16px) rotate(5deg)' } },
        marquee: { to: { transform: 'translateX(-50%)' } },
        scan: { '0%,100%': { top: '10%' }, '50%': { top: '86%' } },
        shimmer: { to: { backgroundPosition: '-200% 0' } },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out -3s infinite',
        marquee: 'marquee 28s linear infinite',
        scan: 'scan 5s ease-in-out infinite',
        'scan-fast': 'scan 2.2s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
}
