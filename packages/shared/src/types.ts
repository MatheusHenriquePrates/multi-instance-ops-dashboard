export type UserRole = "admin" | "operator" | "viewer";

export interface JwtAccessPayload {
  sub: string; // user id
  tenant_id: string;
  role: UserRole;
  exp: number;
  iat: number;
}
