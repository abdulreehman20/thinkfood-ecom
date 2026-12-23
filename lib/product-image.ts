export function isUsableImageSrc(src?: string | null): src is string {
  if (!src) return false;
  return !src.startsWith("blob:") && !src.startsWith("data:");
}

export function shouldUnoptimizeImage(src: string) {
  return (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("blob:") ||
    src.startsWith("data:")
  );
}
