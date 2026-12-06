/// <reference types="vite/client" />

declare const __APP_RELEASE__: string;

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_OBSERVE_PUBLIC_KEY?: string;
  readonly VITE_OBSERVE_ENABLED?: string;
  readonly VITE_APP_RELEASE?: string;
}
