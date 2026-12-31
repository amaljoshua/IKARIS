import js from '@eslint/js';
import tseslint from 'typescript-eslint';
export default tseslint.config({ignores:['dist/**','node_modules/**']}, js.configs.recommended, ...tseslint.configs.recommended, {files:['**/*.{ts,tsx}'], languageOptions:{globals:{self:'readonly',window:'readonly',document:'readonly',navigator:'readonly',URL:'readonly',Blob:'readonly',HTMLVideoElement:'readonly',HTMLImageElement:'readonly',performance:'readonly',setTimeout:'readonly',clearTimeout:'readonly',console:'readonly',requestAnimationFrame:'readonly'}},rules:{'@typescript-eslint/no-non-null-assertion':'off'}});
