import { getKeycloak, ensureFreshToken } from "@/lib/keycloak";

// For fetch-based clients that need the Keycloak Bearer token.
// Uses the same ensureFreshToken logic as the axios apiClient interceptor.
export async function getAuthHeaders(): Promise<Record<string, string>> {
  const kc = getKeycloak();
  if (!kc?.authenticated) return {};
  await ensureFreshToken(30);
  return kc.token ? { Authorization: `Bearer ${kc.token}` } : {};
}
