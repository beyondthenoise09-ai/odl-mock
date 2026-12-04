import { NextResponse } from "next/server";
import { getObjectBuffer } from "@/lib/storage/s3";

export async function GET(_req: Request, context: { params: { key: string[] } }) {
  try {
    const key = context.params.key.join("/");
    // Strictly allow only public banner/icon images, never private PDFs
    if (!key.startsWith("banners/") && !key.startsWith("icons/")) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    const buf = await getObjectBuffer(key);
    const ext = key.split(".").pop()?.toLowerCase();
    const contentType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : ext === "svg"
            ? "image/svg+xml"
            : "image/jpeg";

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
