export default {
  content: ['./index.html','./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syncopate"','sans-serif'],
        body: ['"DM Sans"','sans-serif'],
        mono: ['"Space Mono"','monospace'],
      },
      colors: {
        ink: '#050507',
        surface: '#0c0c10',
        lift: '#131318',
        rim: '#222230',
        accent: '#7B6EF6',
        violet: '#a78bfa',
        amber: '#F59E0B',
        rose: '#F43F5E',
        mint: '#10b981',
        paper: '#F0EEF8',
      },
      keyframes: {
        fadeUp: { from:{opacity:'0',transform:'translateY(24px)'}, to:{opacity:'1',transform:'translateY(0)'} },
        fadeIn: { from:{opacity:'0'}, to:{opacity:'1'} },
        pulse2: { '0%,100%':{opacity:'1'}, '50%':{opacity:'0.4'} },
        shimmer: { '0%':{backgroundPosition:'-200% 0'}, '100%':{backgroundPosition:'200% 0'} },
        float: { '0%,100%':{transform:'translateY(0)'}, '50%':{transform:'translateY(-14px)'} },
      },
      animation: {
        fadeUp: 'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
        fadeIn: 'fadeIn 0.5s ease forwards',
        pulse2: 'pulse2 2s ease-in-out infinite',
        shimmer: 'shimmer 2s infinite',
        float: 'float 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
