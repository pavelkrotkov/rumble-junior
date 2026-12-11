import ts from "typescript-eslint";
import globals from "globals";
export default [
  ...ts.configs.recommended,
  {
    files: ["**/*.{js,ts,mjs}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
];
