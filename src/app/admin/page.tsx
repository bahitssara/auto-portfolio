import { Suspense } from "react";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { requireAdmin } from "@/lib/server/auth";

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const session = await requireAdmin();

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-display-xs font-semibold text-primary">Admin</h1>
        <SignOutButton />
      </div>
      <p className="mt-3 text-md text-tertiary">Signed in as {session.user.email}.</p>
      <p className="mt-8 text-md text-secondary">The content editor is coming in the next step.</p>
    </>
  );
}
