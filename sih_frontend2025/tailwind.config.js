// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     './app/**/*.{js,ts,jsx,tsx,mdx}',
//     './pages/**/*.{js,ts,jsx,tsx,mdx}',
//     './components/**/*.{js,ts,jsx,tsx,mdx}',
//     './src/**/*.{js,ts,jsx,tsx,mdx}',
//   ],
//   theme: {
//     extend: {},
//   },
//   plugins: [],
// }

// In your tailwind.config.js

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        'fade-in-up': {
          '0%': {
            opacity: '0',
            transform: 'translateY(20px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)'
          },
        },
        // START: ADD THIS NEW ANIMATION KEYFRAME
        'floating-bug': {
          '0%, 100%': {
            transform: 'translateY(0) scale(1)' // Start and end at original position/scale
          },
          '50%': {
            transform: 'translateY(-8px) scale(1.05)' // At halfway, slightly lift and scale up
          },
        },
        // END: ADD THIS NEW ANIMATION KEYFRAME
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.6s ease-out forwards',
        // START: ADD THIS NEW ANIMATION PROPERTY
        'floating-bug': 'floating-bug 4s ease-in-out infinite', // Use floating-bug keyframes, 4s duration, ease-in-out, infinite loop
        // END: ADD THIS NEW ANIMATION PROPERTY
      },
      // Keep your other extensions like backgroundImage if you have them
      // backgroundImage: { ... }
    },
  },
  plugins: [],
};