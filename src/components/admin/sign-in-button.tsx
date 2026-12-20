"use client";

import { useState } from "react";
import { AuthErrorNotice } from "@/components/admin/auth-error-notice";
import { Button } from "@/components/base/buttons/button";
import { authClient } from "@/lib/auth-client";

export function SignInButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      {failed && <AuthErrorNotice message="Couldn't start sign-in. Check your connection and try again." />}
      <Button
        size="xl"
        isLoading={pending}
        onClick={async () => {
          setPending(true);
          setFailed(false);
          const { error } = await authClient.signIn.social({
            provider: "github",
            callbackURL: "/admin",
            errorCallbackURL: "/admin/login",
          });
          if (error) {
            setPending(false);
            setFailed(true);
          }
        }}
      >
        Sign in with GitHub
      </Button>
    </div>
  );
}
