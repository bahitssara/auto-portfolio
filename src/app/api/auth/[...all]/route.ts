import { toNextJsHandler } from "better-auth/next-js";
import { authIsConfigured, getAuth } from "@/lib/server/auth";

function handle(method: "GET" | "POST", request: Request) {
  if (!authIsConfigured()) return Response.json({ error: "Admin sign-in is not configured." }, { status: 503 });
  return toNextJsHandler(getAuth())[method](request);
}

export const GET = (request: Request) => handle("GET", request);
export const POST = (request: Request) => handle("POST", request);
