# Authentication

## Overview

Authentication is exclusively via **Keycloak** using **OpenID Connect / JWT (RS256)**. No local username/password authentication exists in production.

## Flow

```
Client                    Django                     Keycloak
  │                          │                           │
  │  GET /api/v1/auth/me     │                           │
  │  Authorization: Bearer   │                           │
  │  <access_token>          │                           │
  ├─────────────────────────>│                           │
  │                          │  JWKS (cached 1h)         │
  │                          ├──────────────────────────>│
  │                          │  {"keys": [...]}           │
  │                          │<──────────────────────────┤
  │                          │                           │
  │                          │  Validate JWT:            │
  │                          │  - Signature (RS256)      │
  │                          │  - exp, iss, aud          │
  │                          │                           │
  │                          │  Upsert User in DB        │
  │                          │                           │
  │  200 OK {user profile}   │                           │
  │<─────────────────────────┤                           │
```

## JWT Claims Extracted

| Claim | Description |
|-------|-------------|
| `sub` | Keycloak user ID (stored as `keycloak_id`) |
| `email` | User email |
| `preferred_username` | Username |
| `given_name` / `family_name` | First / last name |
| `realm_access.roles` | Realm-level roles |
| `resource_access.<client>.roles` | Client-specific roles |
| `groups` | Group memberships |
| `scope` | OAuth2 scopes |

## Configuration

```env
KEYCLOAK_URL=https://keycloak.example.com
KEYCLOAK_REALM=enterprise
KEYCLOAK_CLIENT_ID=django-backend
KEYCLOAK_CLIENT_SECRET=<secret>
KEYCLOAK_AUDIENCE=django-backend
```

## Keycloak Client Setup

1. Create a new **Confidential** client in your Keycloak realm.
2. Set **Valid Redirect URIs** and **Web Origins** appropriately.
3. Enable **Client Roles** if needed.
4. In the **Mappers** tab, add:
   - `groups` mapper (type: Group Membership, token claim: `groups`)
   - Role claim mappers are configured by default.
5. Copy the client secret to `.env`.

## JWKS Caching

Public keys are fetched from `{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/certs` and cached for `KEYCLOAK_JWKS_CACHE_TTL` seconds (default: 3600). On key rotation, Keycloak adds the new key before expiring the old one — the cache handles this gracefully.
