/** Tailwind config — "Night Flight" theme: obsidian stage · crimson signal · chrome silver · wide display type */
module.exports = {
  content: ['./index.html', './projects.html', './project.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        // Obsidian Black · Chrome Silver · Laser Crimson Red. Values live in CSS variables (src/input.css)
        // so the whole site can switch between dark and light mode.
        void: 'rgb(var(--void) / <alpha-value>)',       // page
        surface: 'rgb(var(--surface) / <alpha-value>)', // sections / panels
        raise: 'rgb(var(--raise) / <alpha-value>)',     // cards
        fg: 'rgb(var(--fg) / <alpha-value>)',           // text
        dim: 'rgb(var(--dim) / <alpha-value>)',         // secondary text
        ice: 'rgb(var(--ice) / <alpha-value>)',         // accent: laser red #FF3B36 in dark mode, Crimson #D41514 in light mode
        steel: 'rgb(var(--steel) / <alpha-value>)',     // secondary accent: Chrome Silver (simulation, diagrams)
        ink: 'rgb(var(--ink) / <alpha-value>)',         // hairlines and faint fills (white in dark, charcoal in light)
        cta: 'rgb(var(--cta) / <alpha-value>)',         // Laser Crimson button fill, both modes
        oncta: 'rgb(var(--oncta) / <alpha-value>)',     // text on the Crimson fill (white, 5.4:1)
      },
      fontFamily: {
        display: ['Unbounded', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { page: '1280px' },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        hover: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        shadow: { '0%,100%': { transform: 'scaleX(1)', opacity: '.75' }, '50%': { transform: 'scaleX(.86)', opacity: '.45' } },
        rise: { from: { opacity: 0, transform: 'translateY(26px)' }, to: { opacity: 1, transform: 'none' } },
        blink: { '0%,100%': { opacity: 1 }, '50%': { opacity: .2 } },
        spin: { to: { transform: 'rotate(360deg)' } },
        sweep: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
        hover: 'hover 6s ease-in-out infinite',
        shadow: 'shadow 6s ease-in-out infinite',
        rise: 'rise .9s cubic-bezier(.2,.7,.2,1) both',
        blink: 'blink 1.4s infinite',
        'spin-slow': 'spin 40s linear infinite',
        sweep: 'sweep 6s linear infinite',
      },
    },
  },
  plugins: [],
};
