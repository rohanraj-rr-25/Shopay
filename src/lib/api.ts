import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "VALIDATION_ERROR"
  | "SERVER_ERROR";

export type ApiErrorPayload = {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: string[];
  };
};

type ErrorResponseOptions = {
  code: ApiErrorCode;
  message: string;
  status: number;
  details?: string[];
};

export function apiError({ code, message, status, details }: ErrorResponseOptions) {
  return NextResponse.json(
    {
      ok: false,
      error: { code, message, ...(details ? { details } : {}) },
    } satisfies ApiErrorPayload,
    { status }
  );
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status });
}

export function handleRouteError(error: unknown, fallbackMessage: string) {
  if (error instanceof ZodError) {
    return apiError({
      code: "VALIDATION_ERROR",
      message: "Please check the submitted fields and try again.",
      status: 400,
      details: error.issues.map((issue) => {
        const path = issue.path.length > 0 ? issue.path.join(".") : "request";
        return `${path}: ${issue.message}`;
      }),
    });
  }

  if (error instanceof SyntaxError) {
    return apiError({
      code: "BAD_REQUEST",
      message: "The request body could not be read. Please try again.",
      status: 400,
    });
  }

  return apiError({
    code: "SERVER_ERROR",
    message: fallbackMessage,
    status: 500,
  });
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean })
    | ApiErrorPayload
    | null;

  if (!response.ok || !data || ("ok" in data && data.ok === false)) {
    const errorMessage =
      data && "error" in data && data.error?.message
        ? data.error.message
        : "Something went wrong. Please try again.";
    throw new Error(errorMessage);
  }

  return data as T;
}
