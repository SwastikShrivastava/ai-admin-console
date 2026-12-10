export function one(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function queryString(
  current: Record<string, string | undefined>,
  patch: Record<string, string | null | undefined> = {},
): string {
  const merged: Record<string, string | undefined> = { ...current };
  for (const [key, value] of Object.entries(patch)) {
    if (value === null || value === undefined || value === "") {
      delete merged[key];
    } else {
      merged[key] = value;
    }
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}
