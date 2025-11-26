// ESLint 9 flat config for Next.js
// Next.js 16 uses ESLint 9, but still supports .eslintrc.json format
// This file is for ESLint 9 compatibility, but Next.js will use .eslintrc.json if it exists

import { FlatCompat } from "@eslint/eslintrc";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

