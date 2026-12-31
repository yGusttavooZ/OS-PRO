import globals from "globals";
import pluginJs from "@eslint/js";
import pluginReact from "eslint-plugin-react";
import pluginReactHooks from "eslint-plugin-react-hooks";
import pluginUnusedImports from "eslint-plugin-unused-imports";

const shared = {
  ...pluginJs.configs.recommended,
  languageOptions: {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      ecmaFeatures: { jsx: true },
    },
  },
  plugins: {
    react: pluginReact,
    "react-hooks": pluginReactHooks,
    "unused-imports": pluginUnusedImports,
  },
  settings: { react: { version: "detect" } },
  rules: {
    "no-unused-vars": "off",
    "react/jsx-uses-vars": "error",
    "react/jsx-uses-react": "error",
    "unused-imports/no-unused-imports": "error",
    "unused-imports/no-unused-vars": [
      "warn",
      {
        vars: "all",
        varsIgnorePattern: "^_",
        args: "after-used",
        argsIgnorePattern: "^_",
      },
    ],
    "react/prop-types": "off",
    "react/react-in-jsx-scope": "off",
    "react/no-unknown-property": [
      "error",
      { ignore: ["cmdk-input-wrapper", "toast-close"] },
    ],
    "react-hooks/rules-of-hooks": "error",
  },
};

export default [
  {
    // Frontend inteiro (inclui src/lib e src/api, que antes ficavam de
    // fora e deixaram passar o ReferenceError da gestão de membros).
    files: ["src/**/*.{js,mjs,cjs,jsx}"],
    ignores: ["src/components/ui/**/*"],
    ...shared,
    ...pluginReact.configs.flat.recommended,
    languageOptions: {
      ...shared.languageOptions,
      globals: globals.browser,
    },
    plugins: shared.plugins,
    rules: shared.rules,
  },
  {
    // Código Node: API serverless, servidor, scripts e testes.
    files: [
      "api/**/*.{js,mjs}",
      "server/**/*.{js,mjs}",
      "scripts/**/*.{js,mjs}",
      "tests/**/*.{js,mjs}",
      "*.config.{js,mjs}",
    ],
    ...shared,
    languageOptions: {
      ...shared.languageOptions,
      globals: globals.node,
    },
  },
];
