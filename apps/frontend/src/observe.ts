import { observe } from "@nestjs/observe-browser";
import { clickSpans, failedRequests } from "@nestjs/observe-browser/addons";

const apiBase = import.meta.env.VITE_API_BASE_URL?.trim();
const apiOrigin = apiBase ? new URL(apiBase, window.location.origin).origin : window.location.origin;
const publicKey = import.meta.env.VITE_OBSERVE_PUBLIC_KEY?.trim();

export const observeConfigured = Boolean(
  publicKey && import.meta.env.VITE_OBSERVE_ENABLED !== "false",
);

if (observeConfigured && publicKey) {
  observe.init({
    publicKey,
    release: __APP_RELEASE__,
    environment: import.meta.env.MODE,
    // Attribute API calls to the click/key press that started them and report failed requests.
    integrations: [clickSpans(), failedRequests({ network: true })],
    ...(apiOrigin !== window.location.origin ? { tracePropagationTargets: [apiOrigin] } : {}),
    debug: import.meta.env.DEV,
  });
}

export { observe };
