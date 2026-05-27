import argon2 from "argon2";
import { eq } from "drizzle-orm";

import { db, schema } from "../db/client";

export type LoginResult =
  | { ok: true; user: { id: string; email: string; name: string; role: string; tenantId: string } }
  | { ok: false; reason: "not_found" | "bad_password" };

export async function verifyLogin(email: string, password: string): Promise<LoginResult> {
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);
  if (!user) return { ok: false, reason: "not_found" };

  const ok = await argon2.verify(user.passwordHash, password);
  if (!ok) return { ok: false, reason: "bad_password" };

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: user.tenantId,
    },
  };
}
