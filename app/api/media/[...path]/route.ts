import { readStoredImage } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const key = path.join("/");
  if (!key.startsWith("products/") || key.includes("..")) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const object = await readStoredImage(key);
    if (!object.Body) return new Response("Not found", { status: 404 });
    return new Response(object.Body.transformToWebStream(), {
      headers: {
        "Content-Type": object.ContentType || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[media] read failed", key, error);
    return new Response("Not found", { status: 404 });
  }
}
