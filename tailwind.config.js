/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./providers/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B0F1A",
        card: "#131A2A",
        border: "#2A3447",
        foreground: "#F4F1EA",
        muted: "#8A93A6",
        primary: "#D4AF6F",
        primaryGlow: "#E8C893",
        atlasBlue: "#6BA4FF",
        destructive: "#E5484D",
      },
      fontFamily: {
        arabic: ["NotoSansArabic_500Medium"],
        arabicBold: ["NotoSansArabic_700Bold"],
        body: ["Inter_400Regular"],
      },
    },
  },
  plugins: [],
};
