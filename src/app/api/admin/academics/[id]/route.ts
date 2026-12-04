import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

const PatchSchema = z.object({
  entity: z.enum(["class", "subject", "chapter"]),
  nameEn: z.string().trim().min(1).max(120).optional(),
  nameOd: z.string().trim().min(1).max(120).optional(),
  sessionYear: z.string().trim().max(20).optional(),
  order: z.number().int().min(0).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

export async function PATCH(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "id");
    const body = PatchSchema.parse(await req.json());
    const { classes, subjects, chapters } = await collections();

    const { entity, ...fields } = body;
    const update = { ...fields, updatedAt: new Date() };

    if (entity === "class") await classes.updateOne({ _id: id }, { $set: update });
    else if (entity === "subject") await subjects.updateOne({ _id: id }, { $set: update });
    else await chapters.updateOne({ _id: id }, { $set: update });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: `${entity}.update`,
      targetType: entity,
      targetId: id.toHexString(),
      meta: fields,
      ip: getClientIp(req),
    });

    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request, context: { params: { id: string } }) {
  try {
    const auth = await requireRole("editor");
    const id = parseObjectId(context.params.id, "id");
    const { searchParams } = new URL(req.url);
    const entity = (searchParams.get("entity") || "chapter") as "class" | "subject" | "chapter";
    const { classes, subjects, chapters } = await collections();

    if (entity === "class") await classes.deleteOne({ _id: id });
    else if (entity === "subject") await subjects.deleteOne({ _id: id });
    else await chapters.deleteOne({ _id: id });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: `${entity}.delete`,
      targetType: entity,
      targetId: id.toHexString(),
      meta: {},
      ip: getClientIp(req),
    });

    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
