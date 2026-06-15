/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        medpulse: {
          primary: '#DC2626',
          secondary: '#16A34A',
          accent: '#0891B2',
        },
        // Calm, trustworthy teal — the primary brand surface color
        brand: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          950: '#083344',
        },
        emergency: '#DC2626',
        urgent: '#F59E0B',
        important: '#3B82F6',
        routine: '#10B981',
        ink: '#0b1f29',
      },
      fontFamily: {
        heading: ['Poppins', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 10px -3px rgba(15, 63, 84, 0.12)',
        card: '0 18px 40px -20px rgba(8, 51, 68, 0.35)',
        glow: '0 0 0 1px rgba(255,255,255,0.4), 0 20px 50px -12px rgba(8, 145, 178, 0.45)',
        emergency: '0 14px 30px -10px rgba(220, 38, 38, 0.5)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(60% 80% at 15% 10%, rgba(34,211,238,0.20) 0%, transparent 60%), radial-gradient(50% 70% at 90% 0%, rgba(16,185,129,0.18) 0%, transparent 55%), radial-gradient(55% 60% at 80% 100%, rgba(220,38,38,0.12) 0%, transparent 60%)',
        'grid-faint':
          'linear-gradient(rgba(8,51,68,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(8,51,68,0.05) 1px, transparent 1px)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-22px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.06)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.7' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        blob: {
          '0%, 100%': { borderRadius: '42% 58% 63% 37% / 41% 44% 56% 59%' },
          '50%': { borderRadius: '58% 42% 38% 62% / 56% 58% 42% 44%' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        beat: {
          '0%, 100%': { transform: 'scale(1)' },
          '15%': { transform: 'scale(1.18)' },
          '30%': { transform: 'scale(0.97)' },
          '45%': { transform: 'scale(1.1)' },
          '60%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in': 'fadeIn 0.8s ease both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2.4s cubic-bezier(0.4,0,0.2,1) infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        blob: 'blob 12s ease-in-out infinite',
        marquee: 'marquee 28s linear infinite',
        beat: 'beat 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
