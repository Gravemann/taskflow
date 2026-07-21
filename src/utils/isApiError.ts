import type { ApiError } from "@/types/api";

const VALID_ERROR_TYPES = [
  "network",
  "server",
  "validation",
  "client",
] as const;

export function isApiError(error: unknown): error is ApiError {
  if (typeof error !== "object" || error === null) return false;
  if (!("type" in error)) return false;

  const errorWithType = error as { type: unknown };

  return (
    typeof errorWithType.type === "string" &&
    VALID_ERROR_TYPES.includes(
      errorWithType.type as (typeof VALID_ERROR_TYPES)[number],
    )
  );
}
