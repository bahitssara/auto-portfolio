import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AuthErrorNotice } from "@/components/admin/auth-error-notice";
import { SignInButton } from "@/components/admin/sign-in-button";
import { authErrorMessage } from "@/lib/auth-errors";
import { authIsConfigured, getAdminSession } from "@/lib/server/auth";

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <Suspense fallback={null}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  // authIsConfigured() reads env vars; keep this render at request time.
  await connection();
  if (!authIsConfigured()) {
    return (
      <>
        <h1 className="text-display-xs font-semibold text-primary">Admin sign-in is not set up</h1>
        <p className="mt-3 text-md text-tertiary">
          Set <code>BETTER_AUTH_SECRET</code>, <code>BETTER_AUTH_URL</code>, <code>GITHUB_CLIENT_ID</code>, <code>GITHUB_CLIENT_SECRET</code>{" "}
          and <code>ADMIN_EMAIL</code> in your environment, then restart. See <code>.env.example</code> and the README. The public site works
          without them.
        </p>
      </>
    );
  }

  if (await getAdminSession()) redirect("/admin");

  const message = authErrorMessage((await searchParams).error);

  return (
    <>
      <h1 className="text-display-xs font-semibold text-primary">Admin</h1>
      <p className="mt-3 text-md text-tertiary">Sign in with the GitHub account for the owner of this site.</p>
      {message && (
        <div className="mt-6">
          <AuthErrorNotice message={message} />
        </div>
      )}
      <div className="mt-8">
        <SignInButton />
      </div>
    </>
  );
}
