import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { ZodError } from "zod";

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiFailure = { ok: false; error: { code: string; message: string } };

export function ok<T>(data: T, status = 200) {
  return NextResponse.json<ApiSuccess<T>>({ ok: true, data }, { status });
}

export function fail(code: string, message: string, status = 400) {
  return NextResponse.json<ApiFailure>({ ok: false, error: { code, message } }, { status });
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return fail("VALIDATION_ERROR", issue ? `${issue.path.join(".") || "input"}: ${issue.message}` : "Invalid input", 400);
  }
  if (err instanceof HttpError) {
    return fail(err.code, err.message, err.status);
  }
  const message = err instanceof Error ? err.message : "Internal server error";
  return fail("INTERNAL_ERROR", message, 500);
}

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

export function parseObjectId(id: string, label = "id"): ObjectId {
  if (!ObjectId.isValid(id)) {
    throw new HttpError(400, "INVALID_ID", `Invalid ${label}`);
  }
  return new ObjectId(id);
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
