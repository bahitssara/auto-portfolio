import "server-only";

/** An error whose message is safe to show the user. Anything else is logged and replaced with a generic message. */
export class ResumeError extends Error {
  constructor(
    message: string,
    readonly status = 422,
    readonly code?: string,
  ) {
    super(message);
    this.name = "ResumeError";
  }
}
