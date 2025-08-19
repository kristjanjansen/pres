import typography from "@tailwindcss/typography";

export default {
  plugins: [typography],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter Tight", "sans-serif"],
      },
    },
  },
};
