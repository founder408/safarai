/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#080E1A',
        'bg-secondary': '#0D1525',
        'bg-card': '#111E30',
        'bg-card-hover': '#162540',
        gold: {
          DEFAULT: '#C9A96E',
          light: '#E8C97A',
          muted: 'rgba(201, 169, 110, 0.15)',
        },
        'text-primary': '#F5F0E8',
        'text-secondary': '#8B9BB4',
        'text-muted': '#4A5568',
        success: '#22C55E',
        line: {
          DEFAULT: 'rgba(201, 169, 110, 0.12)',
          hover: 'rgba(201, 169, 110, 0.25)',
        },
        navy: {
          border: '#1E2D4A',
          card: '#111827',
        },
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      letterSpacing: {
        heading: '-0.5px',
        label: '2px',
      },
      fontSize: {
        label: '11px',
      },
      maxWidth: {
        content: '1200px',
      },
    },
  },
  plugins: [],
};
