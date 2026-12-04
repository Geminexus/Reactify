import type { FieldError } from "react-hook-form";

/**
 * Os erros do campo, do primeiro ao último, sem repetir texto. Com
 * `criteriaMode: "all"`, o react-hook-form guarda cada erro do schema em
 * `types` (um texto ou uma lista por código); `message` é o primeiro.
 */
export function fieldErrorMessages(error: FieldError | undefined): string[] | undefined {
  if (!error) return undefined;
  const all = [
    error.message,
    ...Object.values(error.types ?? {}).flatMap((value) =>
      Array.isArray(value) ? value : [value],
    ),
  ].filter((message): message is string => typeof message === "string" && message !== "");
  const unique = [...new Set(all)];
  return unique.length > 0 ? unique : undefined;
}
