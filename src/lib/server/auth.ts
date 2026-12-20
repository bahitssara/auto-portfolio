import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/db";
import { ADMIN_ONLY_CODE } from "@/lib/auth-errors";

function isAdminEmail(email: string | null | undefined) {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(admin && email && email.trim().toLowerCase() === admin);
}

/** True when every variable needed for admin sign-in is set. Without them /admin explains what is missing and the public site is unaffected. */
export function authIsConfigured() {
  return Boolean(
    process.env.BETTER_AUTH_SECRET && process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET && process.env.ADMIN_EMAIL?.trim(),
  );
}

function createAuth() {
  return betterAuth({
    database: drizzleAdapter(db, { provider: "sqlite" }),
    socialProviders: {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID ?? "",
        clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      },
    },
    // We never use GitHub's token after sign-in, but if it is stored it must not sit in the database in plain text.
    account: { encryptOAuthTokens: true },
    databaseHooks: {
      user: {
        create: {
          // Only the owner may ever get an account. Anyone else who completes GitHub sign-in is turned away here.
          before: async (user) => {
            if (!isAdminEmail(user.email) || !user.emailVerified) {
              // The code is what makes the OAuth callback redirect to the login page. Without it the browser gets raw JSON.
            throw new APIError("FORBIDDEN", { message: "This account is not allowed to sign in.", code: ADMIN_ONLY_CODE });
            }
            return { data: user };
          },
        },
      },
    },
    plugins: [nextCookies()], // keep last
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

/** Built on first use, because betterAuth() throws in production when the secret is missing. Call authIsConfigured() first. */
export function getAuth() {
  return (instance ??= createAuth());
}

/** The signed-in admin, or null. Checks the email on every call, so changing ADMIN_EMAIL locks out the old account immediately. */
export async function getAdminSession() {
  // Env vars are read here, so without this Next would prerender the "not configured" result at build time and keep serving it.
  await connection();
  if (!authIsConfigured()) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session || !session.user.emailVerified || !isAdminEmail(session.user.email)) return null;
  return session;
}

/** For admin pages and server actions. Call it inside each one; do not rely on the proxy or layout alone. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
