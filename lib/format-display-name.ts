/** Title-case labels that were stored or styled as ALL CAPS. */
export function formatDisplayName(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  const letters = trimmed.replace(/[^A-Za-z]/g, "");
  if (!letters || letters !== letters.toUpperCase()) return trimmed;
  return trimmed.replace(/[A-Za-z0-9.]+/g, (word) => {
    const letters = word.replace(/[^A-Za-z]/g, "");
    if (letters.length > 0 && letters.length <= 3) return word;
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}
