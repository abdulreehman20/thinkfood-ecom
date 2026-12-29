export function isUsableImageSrc(src?: string | null): src is string {
  if (!src) return false;
  return !src.startsWith("blob:") && !src.startsWith("data:");
}

const OPTIMIZED_REMOTE_HOSTS = [".neon.tech", ".amazonaws.com"];

export function shouldUnoptimizeImage(src: string) {
  if (src.startsWith("blob:") || src.startsWith("data:")) return true;
  if (!src.startsWith("http://") && !src.startsWith("https://")) return false;
  try {
    const host = new URL(src).hostname;
    return !OPTIMIZED_REMOTE_HOSTS.some((suffix) => host.endsWith(suffix));
  } catch {
    return true;
  }
}
