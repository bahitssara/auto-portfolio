/** Raised by our sign-up hook in src/lib/server/auth.ts. Better Auth only redirects errors that carry a code. */
export const ADMIN_ONLY_CODE = "ADMIN_ONLY";

const messages: Record<string, string> = {
  [ADMIN_ONLY_CODE]: "That GitHub account isn't allowed to sign in. Only the site owner can use the admin area.",
  access_denied: "Sign-in was cancelled. You can try again when you're ready.",
  email_not_found: "GitHub didn't share an email address. Make your primary email visible to the app, then try again.",
  email_not_verified: "The email on that GitHub account isn't verified. Verify it on GitHub, then try again.",
};

/** Maps the `error` code in the URL to text we wrote. The provider's own description is never shown. */
export function authErrorMessage(code: string | string[] | undefined) {
  if (!code) return null;
  return (typeof code === "string" && messages[code]) || "Sign-in failed. Please try again.";
}
