/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Portfolio page the "← Ravi Corrie" link points to (build time). */
  readonly VITE_PORTFOLIO_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
