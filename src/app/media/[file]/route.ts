import { loadSiteImage } from "@/lib/site-media";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const image = await loadSiteImage(file);
  if (!image) return new Response(null, { status: 404 });

  return new Response(image.bytes, {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
