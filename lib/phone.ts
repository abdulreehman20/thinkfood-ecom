export function normalizePhone(value: string) {
  return value.trim().replace(/[\s-]/g, "");
}

export function isValidPhone(value: string) {
  return /^\+?[0-9]{10,15}$/.test(normalizePhone(value));
}
