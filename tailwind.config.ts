import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        black: '#0a0a0a',
        white: '#fafafa',
        'gray-100': '#f5f5f5',
        'gray-200': '#e8e8e8',
        'gray-400': '#a0a0a0',
        'gray-600': '#666',
        'gray-800': '#222',
        accent: '#c8a96e',
        'accent-dark': '#a8874e',
        'accent-light': '#e8c98e',
        danger: '#e03030',
        success: '#2a9d5c',
      },
      fontFamily: {
        display: ["'Bebas Neue'", 'sans-serif'],
        body: ["'Inter'", 'sans-serif'],
      },
      spacing: {
        'nav-h': '72px',
      },
      borderRadius: {
        base: '8px',
        lg: '16px',
      },
      boxShadow: {
        base: '0 4px 24px rgba(0,0,0,.08)',
        lg: '0 12px 48px rgba(0,0,0,.14)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(.4,0,.2,1)',
      },
      letterSpacing: {
        tighter: '-0.05em',
        tight: '-0.025em',
        normal: '0em',
        wide: '0.025em',
        wider: '0.05em',
        widest: '0.1em',
        '04em': '0.04em',
        '05em': '0.05em',
        '06em': '0.06em',
        '1em': '0.1em',
        '12em': '0.12em',
        '15em': '0.15em',
        '18em': '0.18em',
        '2em': '0.2em',
        '25em': '0.25em',
        '3em': '0.3em',
        '35em': '0.35em',
      },
    },
  },
  plugins: [],
}
export default config
