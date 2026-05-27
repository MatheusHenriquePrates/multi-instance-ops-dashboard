/**
 * Seed a demo tenant + admin user. Idempotent — re-running is a no-op.
 *
 *   pnpm db:seed
 */

import argon2 from "argon2";
import { eq } from "drizzle-orm";

import { db, schema } from "./client";

const DEMO_TENANT_SLUG = "demo";
const DEMO_TENANT_NAME = "Demo Tenant";
const DEMO_EMAIL = "owner@demo.local";
const DEMO_PASSWORD = "demo-password";
const DEMO_NAME = "Demo Owner";

async function main() {
  let [tenant] = await db
    .select()
    .from(schema.tenants)
    .where(eq(schema.tenants.slug, DEMO_TENANT_SLUG))
    .limit(1);

  if (!tenant) {
    [tenant] = await db
      .insert(schema.tenants)
      .values({ slug: DEMO_TENANT_SLUG, name: DEMO_TENANT_NAME })
      .returning();
    console.log(`[seed] tenant created: ${tenant.slug}`);
  } else {
    console.log(`[seed] tenant exists: ${tenant.slug}`);
  }

  let [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, DEMO_EMAIL))
    .limit(1);

  if (!user) {
    const passwordHash = await argon2.hash(DEMO_PASSWORD);
    [user] = await db
      .insert(schema.users)
      .values({
        tenantId: tenant.id,
        email: DEMO_EMAIL,
        passwordHash,
        name: DEMO_NAME,
        role: "admin",
      })
      .returning();
    console.log(`[seed] user created: ${user.email}`);
  } else {
    console.log(`[seed] user exists: ${user.email}`);
  }

  console.log("");
  console.log("----------------------------------------------------------------");
  console.log("  Demo credentials");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log("----------------------------------------------------------------");

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
