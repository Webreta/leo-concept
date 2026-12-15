import { readFile } from "fs/promises";
import path from "path";

// Next.js public/ altındaki dosya listesini sunucu açılışında sabitler; admin
// panelinden sonradan yüklenen dosyalar bu yüzden 404 verir. Statik katmanda
// bulunamayan /uploads/* istekleri buraya düşer ve diskten okunur.

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const notFound = () => new Response("Bulunamadı", { status: 404 });

  const filePath = path.resolve(UPLOAD_DIR, ...(await params).path);
  const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()];
  // uploads dışına çıkma (../) denemelerini ve bilinmeyen türleri reddet
  if (!filePath.startsWith(UPLOAD_DIR + path.sep) || !contentType) {
    return notFound();
  }

  try {
    const file = await readFile(filePath);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return notFound();
  }
}
