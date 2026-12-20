"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";
import { ErrorNotice } from "@/components/admin/error-notice";
import { Button } from "@/components/base/buttons/button";

type Props = {
  action: () => Promise<ActionState>;
  children: string;
  color?: "primary" | "secondary" | "secondary-destructive";
  confirmMessage?: string;
  isDisabled?: boolean;
};

export function ActionButton({ action, children, color = "secondary", confirmMessage, isDisabled }: Props) {
  const [state, formAction, pending] = useActionState(async () => action(), null);

  return (
    <form
      action={formAction}
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      <Button type="submit" size="md" color={color} isLoading={pending} isDisabled={isDisabled}>
        {children}
      </Button>
      {state && "error" in state && <ErrorNotice message={state.error} />}
    </form>
  );
}
