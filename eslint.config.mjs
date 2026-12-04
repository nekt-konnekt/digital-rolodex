import coreWebVitals from "eslint-config-next/core-web-vitals";

const config = [...coreWebVitals, { rules: { "react/no-unescaped-entities": "off" } }, { ignores: [".next/**", "next-env.d.ts"] }];
export default config;
