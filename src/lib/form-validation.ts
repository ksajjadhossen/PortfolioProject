import "server-only";

export class FormError extends Error {}

export function readText(form: FormData, name: string, label: string, maxLength: number, required = false) {
  const input = form.get(name);
  if (input !== null && typeof input !== "string") throw new FormError(`${label} must be text.`);

  const value = input?.trim() ?? "";
  if (!value && required) throw new FormError(`${label} is required.`);
  if (value.length > maxLength) throw new FormError(`${label} must be ${maxLength} characters or fewer.`);
  return value;
}

export function readUrl(form: FormData, name: string, label: string) {
  const value = readText(form, name, label, 2048);
  if (!value) return null;

  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password && url.href.length <= 2048) {
      return url.href;
    }
  } catch {
    // Use the same message for invalid URLs and unsupported protocols.
  }

  throw new FormError(`${label} must be an HTTP or HTTPS URL of 2048 characters or fewer.`);
}

export function readList(form: FormData, name: string, label: string) {
  const values = readText(form, name, label, 2000).split(",").map((value) => value.trim()).filter(Boolean);
  if (values.length > 20 || values.some((value) => value.length > 60)) {
    throw new FormError(`${label} supports up to 20 entries of 60 characters each.`);
  }
  return [...new Set(values)];
}
