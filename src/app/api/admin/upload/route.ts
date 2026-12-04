import crypto from "crypto";
import { PDFDocument } from "pdf-lib";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { uploadObject, isStorageConfigured } from "@/lib/storage/s3";
import { writeActivityLog } from "@/lib/audit/log";

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    if (!isStorageConfigured()) {
      return fail("STORAGE_NOT_CONFIGURED", "S3-compatible object storage is not configured", 503);
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const kind = String(formData.get("kind") || "pdf");

    if (!(file instanceof File)) {
      return fail("MISSING_FILE", "File is required", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (buffer.length === 0 || buffer.length > 50 * 1024 * 1024) {
      return fail("INVALID_FILE_SIZE", "File must be between 1 byte and 50 MB", 400);
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;

    if (kind === "pdf") {
      if (file.type && file.type !== "application/pdf" && !safeName.toLowerCase().endsWith(".pdf")) {
        return fail("INVALID_TYPE", "Only PDF files are allowed", 400);
      }
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const pageCount = pdfDoc.getPageCount();
      const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
      const storageKey = `pdfs/${unique}-${safeName}`;

      await uploadObject({ key: storageKey, body: buffer, contentType: "application/pdf" });
      await writeActivityLog({
        actorId: auth.user._id,
        actorRole: auth.user.role,
        action: "storage.upload_pdf",
        targetType: "storage",
        targetId: storageKey,
        meta: { sizeBytes: buffer.length, pageCount },
        ip: getClientIp(req),
      });

      return ok({
        storageKey,
        fileName: file.name,
        sizeBytes: buffer.length,
        pageCount,
        sha256,
      });
    }

    if (kind === "banner" || kind === "icon") {
      const prefix = kind === "banner" ? "banners" : "icons";
      const storageKey = `${prefix}/${unique}-${safeName}`;
      await uploadObject({
        key: storageKey,
        body: buffer,
        contentType: file.type || "image/png",
      });
      return ok({
        storageKey,
        publicUrl: `/api/public/media/${encodeURI(storageKey)}`,
      });
    }

    return fail("INVALID_KIND", "Unsupported upload kind", 400);
  } catch (err) {
    return handleApiError(err);
  }
}
