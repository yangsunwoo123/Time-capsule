import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        capsule: {
          dark: '#0a0a0f',
          navy: '#0d1117',
          purple: '#1a0533',
          gold: '#d4a843',
          amber: '#f59e0b',
          glow: '#7c3aed',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'star-twinkle': 'starTwinkle 3s ease-in-out infinite',
        'countdown': 'countdown 1s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.5)' },
          '50%': { boxShadow: '0 0 60px rgba(124, 58, 237, 0.9)' },
        },
        starTwinkle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
        countdown: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      backgroundImage: {
        'galaxy': 'radial-gradient(ellipse at top, #1a0533 0%, #0a0a0f 60%)',
        'capsule-gradient': 'linear-gradient(135deg, #1a0533 0%, #0d1117 50%, #0a0a0f 100%)',
        'gold-gradient': 'linear-gradient(135deg, #d4a843 0%, #f59e0b 50%, #d4a843 100%)',
      },
    },
  },
  plugins: [],
}

export default config
