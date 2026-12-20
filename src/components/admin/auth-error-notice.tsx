import { AlertCircle } from "@untitledui/icons";

export function AuthErrorNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-error bg-error-primary p-4">
      <AlertCircle aria-hidden className="size-5 shrink-0 text-fg-error-primary" />
      <p className="text-sm text-error-primary">{message}</p>
    </div>
  );
}
