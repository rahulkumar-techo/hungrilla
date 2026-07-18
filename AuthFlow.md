# Hungrilla Auth Flow

## Overview

Hungrilla uses a token-based authentication system with secure storage and automatic token refresh. The app does not persist auth state in AsyncStorage — only `expo-secure-store` is used for sensitive credentials.

---

## Storage Architecture

| Layer | Purpose | Storage |
|-------|---------|---------|
| SecureStore | `accessToken`, `refreshToken`, expiry timestamps | `expo-secure-store` |
| Zustand store | `isLoading`, `isAuthenticated`, `accessToken`, `user` | In-memory only |
| AsyncStorage | Cart, favorites, onboarding, theme, language | Regular async storage |

---

## Auth State Shape

```typescript
type AuthState = {
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  user: User | null;
};
```

The store is created with zustand **without** `persist`. Tokens are managed exclusively through `secureStorage`.

---

## App Launch Flow

```
App Launch
    │
    ▼
Native Splash Screen
    │
    ▼
Read tokens from SecureStore (~5–20 ms)
    │
    ▼
Has accessToken?
    │
 ┌──┴──────────────┐
 │                 │
 No               Yes
 │                 │
 ▼                 ▼
Login           GET /auth/me
                     │
           ┌─────────┴─────────┐
           │                   │
         200                  401
           │                   │
           ▼                   ▼
      Save user          Refresh Token
           │                   │
           ▼              success?
      Hide splash            │
           │           ┌──────┴──────┐
           │          Yes            No
           │           │             │
           │           ▼             ▼
           │      Retry /me      Logout
           │           │             │
           │           ▼             ▼
           │      Success → Home   Login
           │           │
           │           ▼
           │        Save user
           │           │
           │           ▼
           │        Hide splash
           │           │
           │           ▼
           │         Home
           │
           ▼
         Login
```

---

## Implementation Details

### 1. Secure Storage (`src/lib/secureStorage.ts`)

Stores and retrieves the full token payload:

```typescript
interface SecureTokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  refreshTokenExpiresAt: number;
}
```

All operations are async and use `expo-secure-store`.

### 2. Auth Store (`src/store/user.store.ts`)

The store is **not persisted**. It reads from secure storage on demand:

- **`hydrateSession()`** — Called on app launch. Reads tokens from SecureStore, calls `GET /auth/me`, and populates the store. If `/me` returns 401, it automatically calls `POST /auth/refresh` and retries `/me`.
- **`login()`** — Saves tokens to SecureStore and updates the in-memory state.
- **`logout()`** — Clears SecureStore and resets the store.
- **`updateTokens()`** — Saves new tokens to SecureStore and updates the in-memory state.
- **`refreshSession()`** — Calls `POST /auth/refresh` with the stored refresh token, then updates SecureStore.

### 3. HTTP Client (`src/apis/client.ts`)

Axios interceptor handles 401 responses globally:

1. Any request that returns `401 Unauthorized` triggers the refresh flow.
2. A refresh request is sent to `POST /auth/refresh` using the stored refresh token.
3. If refresh succeeds:
   - New tokens are saved to SecureStore.
   - The store is updated with new tokens.
   - All pending requests are retried with the new access token.
4. If refresh fails:
   - All pending requests are rejected.
   - The store is logged out.

### 4. Auth API (`src/apis/auth.api.ts`)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `login()` | `POST /auth/login` | Exchange username/password for tokens |
| `register()` | `POST /auth/signup` | Create account and get tokens |
| `me()` | `GET /auth/me` | Fetch current user profile |
| `refresh()` | `POST /auth/refresh` | Get new access token using refresh token |

---

## Login / Signup Flow

```
User enters credentials
    │
    ▼
POST /auth/login (or /auth/signup)
    │
    ▼
Server returns { user, token, refreshToken }
    │
    ▼
Save tokens to SecureStore
    │
    ▼
Update Zustand store (accessToken + user)
    │
    ▼
Navigate to Home
```

---

## Token Refresh Flow

```
API request returns 401
    │
    ▼
Read refreshToken from SecureStore
    │
    ▼
Has refreshToken?
    │
 ┌──┴──────────────┐
 │                 │
 No               Yes
 │                 │
 ▼                 ▼
Logout         POST /auth/refresh
                     │
              ┌──────┴──────┐
              │             │
           Success        Failure
              │             │
              ▼             ▼
         Save tokens      Logout
              │
              ▼
         Retry original request
```

---

## Security Notes

- Tokens are never stored in AsyncStorage or zustand persist.
- SecureStore is encrypted on both iOS (Keychain) and Android (Keystore).
- The refresh token has a longer expiry (30 days) than the access token (7 days).
- On refresh failure or missing refresh token, the app immediately logs out.
