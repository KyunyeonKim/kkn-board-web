/** Tailwind 설정 — content에 적힌 파일에서 쓰인 클래스만 골라 CSS를 만든다 (안 쓰는 건 빌드에서 빠짐) */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
    },
  },
  plugins: [],
};
