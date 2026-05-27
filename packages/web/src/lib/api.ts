/**
 * Tiny HTTP client for the BFF. Stores the access token in localStorage —
 * simple, fine for an internal admin app. For a public-facing app use httpOnly
 * cookies and a refresh-token rotation flow.
 */

const BFF_URL =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_BFF_URL ?? "http://localhost:5000")
    : "http://localhost:5000";

const TOKEN_KEY = "dashboard.access_token";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token === null) window.localStorage.removeItem(TOKEN_KEY);
  else window.localStorage.setItem(TOKEN_KEY, token);
}

export async function bff<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BFF_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`BFF ${path} failed: ${res.status} ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BFF_URL}/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Login failed: ${body.slice(0, 200)}`);
  }
  const data = (await res.json()) as { access_token: string };
  setToken(data.access_token);
}

export function logout() {
  setToken(null);
}
