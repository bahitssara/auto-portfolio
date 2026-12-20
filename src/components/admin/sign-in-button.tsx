"use client";

import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { authClient } from "@/lib/auth-client";

export function SignInButton() {
  const [pending, setPending] = useState(false);

  return (
    <Button
      size="xl"
      isLoading={pending}
      onClick={async () => {
        setPending(true);
        const { error } = await authClient.signIn.social({
          provider: "github",
          callbackURL: "/admin",
          errorCallbackURL: "/admin/login?error=1",
        });
        if (error) setPending(false);
      }}
    >
      Sign in with GitHub
    </Button>
  );
}
