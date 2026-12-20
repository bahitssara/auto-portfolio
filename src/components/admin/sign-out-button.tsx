"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  return (
    <Button
      color="secondary"
      size="md"
      onClick={() => authClient.signOut({ fetchOptions: { onSuccess: () => router.push("/admin/login") } })}
    >
      Sign out
    </Button>
  );
}
