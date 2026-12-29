import { UAParser } from "ua-parser-js";

export function parseUserAgent(userAgent?: string | null) {
  if (!userAgent?.trim()) {
    return { label: "Unknown device", mobile: false };
  }

  const parsed = UAParser(userAgent);
  const browser = parsed.browser.name ?? "Unknown browser";
  const os = parsed.os.name ?? "Unknown OS";
  const type = parsed.device.type;
  const mobile = type === "mobile" || type === "tablet";

  return { label: `${browser}, ${os}`, mobile };
}
