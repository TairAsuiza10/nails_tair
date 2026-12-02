/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* ---- Identidad GLOWLY · Modern Blush ---------------------------- */
        porcelain: '#FFF7F8',
        nude: '#F4DDE5',
        blush: '#E6A8BE',
        berry: '#C66D91',
        plum: '#633B53',

        /* ---- Tokens semánticos ------------------------------------------ */
        canvas: '#FFF7F8', // Background
        surface: '#FFFFFF', // Surface
        'surface-muted': '#FBF2F5', // Surface muted
        'surface-sunken': '#F6E7ED', // Superficie hundida (chips, thumbs)
        line: '#ECDAE2', // Border
        'line-strong': '#D9BCCB', // Border de controles

        ink: '#633B53', // Text primary
        'ink-soft': '#6F5364', // Text secondary
        'ink-muted': '#7F6273', // Metadatos (5.1:1 sobre Porcelana)

        primary: {
          DEFAULT: '#633B53',
          hover: '#4E2D41',
          soft: '#F4DDE5',
          foreground: '#FFF7F8',
        },
        accent: {
          DEFAULT: '#C66D91',
          soft: '#F7E5EC',
          strong: '#B4587D',
        },
        selected: '#F7E8EE',
        focus: '#C66D91',
        disabled: '#EFE2E7',

        success: '#3F6B52',
        warning: '#8A5A1E',
        danger: '#A33B4E',
        'danger-soft': '#F9E6E9',

        /* ---- Alias heredados (compatibilidad con clases existentes) ----- */
        wine: {
          DEFAULT: '#633B53',
          deep: '#4E2D41',
          soft: '#F4DDE5',
        },
        rose: {
          DEFAULT: '#E6A8BE',
          soft: '#F4DDE5',
          wash: '#FFF7F8',
        },
        neutral: '#F4DDE5',
        emerald: '#3F6B52',
        error: '#A33B4E',
        'error-container': '#F9E6E9',
        'on-error-container': '#6E2432',
        'on-primary': '#FFF7F8',
        'on-surface': '#633B53',
        'on-surface-variant': '#6F5364',
        outline: '#7F6273',
        'outline-variant': '#ECDAE2',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FBF2F5',
        'surface-container': '#F6E7ED',
        'surface-container-high': '#F1DCE5',
        'surface-container-highest': '#EBD3DE',
        map: {
          ground: '#FFF7F8',
          road: '#F4DDE5',
          water: '#E9DCE3',
        },
      },

      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
      },

      fontSize: {
        'display-lg': ['30px', { lineHeight: '38px', letterSpacing: '-0.02em', fontWeight: '400' }],
        'display-md': ['26px', { lineHeight: '34px', letterSpacing: '-0.015em', fontWeight: '400' }],
        'headline-lg': ['22px', { lineHeight: '30px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-md': ['20px', { lineHeight: '28px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'headline-sm': ['17px', { lineHeight: '24px', fontWeight: '700' }],
        'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '21px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '19px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '18px', fontWeight: '600' }],
        'label-md': ['13px', { lineHeight: '17px', fontWeight: '600' }],
        'label-sm': ['11px', { lineHeight: '15px', letterSpacing: '0.04em', fontWeight: '700' }],
      },

      borderRadius: {
        sm: '0.25rem',
        DEFAULT: '0.5rem',
        md: '0.625rem',
        lg: '0.75rem',
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
        full: '9999px',
      },

      spacing: {
        gutter: '1rem',
        'gutter-mobile': '0.75rem',
        margin: '2rem',
        'margin-mobile': '1rem',
        'space-xs': '0.25rem',
        'space-sm': '0.5rem',
        'space-md': '1rem',
        'space-lg': '1.5rem',
        'space-xl': '2.5rem',
      },

      maxWidth: {
        sidebar: '480px',
        'sidebar-min': '380px',
      },

      boxShadow: {
        e1: '0 1px 2px rgba(99, 59, 83, 0.04), 0 1px 3px rgba(99, 59, 83, 0.05)',
        e2: '0 4px 16px rgba(99, 59, 83, 0.08)',
        e3: '0 12px 32px rgba(99, 59, 83, 0.12)',
        e4: '0 24px 56px rgba(99, 59, 83, 0.18)',
        focus: '0 0 0 4px rgba(198, 109, 145, 0.16)',
      },

      backdropBlur: {
        panel: '12px',
      },

      transitionTimingFunction: {
        soft: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
      },

      keyframes: {
        'pin-pop': {
          '0%': { transform: 'translateY(3px) scale(0.94)', opacity: '0' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
        'halo-pulse': {
          '0%': { transform: 'scale(0.9)', opacity: '0.5' },
          '70%': { transform: 'scale(1.55)', opacity: '0' },
          '100%': { transform: 'scale(1.55)', opacity: '0' },
        },
        'sheet-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },

      animation: {
        'pin-pop': 'pin-pop 200ms cubic-bezier(0.22, 0.61, 0.36, 1) both',
        'halo-pulse': 'halo-pulse 2.4s cubic-bezier(0.22, 0.61, 0.36, 1) infinite',
        'sheet-up': 'sheet-up 220ms cubic-bezier(0.22, 0.61, 0.36, 1) both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
