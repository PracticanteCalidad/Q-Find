import Keycloak from "keycloak-js";

let _instance: Keycloak | null = null;
let _initPromise: Promise<boolean> | null = null;

export function getKeycloak(): Keycloak | null {
  if (typeof window === "undefined") return null;
  if (!_instance) {
    _instance = new Keycloak({
      url: process.env.NEXT_PUBLIC_KEYCLOAK_URL!,
      realm: process.env.NEXT_PUBLIC_KEYCLOAK_REALM!,
      clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID!,
    });
  }
  return _instance;
}

// Idempotent — returns the same Promise on repeated calls, safe under React Strict Mode.
export function initKeycloak(): Promise<boolean> {
  const kc = getKeycloak();
  if (!kc) return Promise.resolve(false);
  if (!_initPromise) {
    _initPromise = kc.init({
      onLoad: "login-required",
      pkceMethod: "S256",
      checkLoginIframe: false,
    });
  }
  return _initPromise;
}

// Ensure the access token is valid for at least `minValidity` seconds.
// If the refresh token is expired, redirects to Keycloak login.
// All outbound HTTP clients should call this before attaching the Bearer token.
export async function ensureFreshToken(minValidity = 30): Promise<void> {
  const kc = getKeycloak();
  if (!kc?.authenticated) return;
  try {
    await kc.updateToken(minValidity);
  } catch {
    kc.login();
  }
}
