import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef5fc',
          100: '#d8e8f8',
          200: '#b3d1f0',
          300: '#84b4e5',
          400: '#5394d6',
          500: '#357ec6',
          600: '#226AB3',
          700: '#1D5B9B',
          800: '#19508A',
          900: '#226AB3',
          950: '#154577'
        },
        brand: {
          orange: '#F26B1D',
          orangeHover: '#D9580E',
          slate: '#5C6B7A',
          primary: '#54A5BE',
          secondary: '#BFB59E',
          accent: '#5A3E36',
          alloy: '#C8C9CE',
          charcoal: '#232323'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      maxWidth: {
        'screen-2xl': '1440px',
      }
    },
  },
  plugins: [],
};

export default config;
