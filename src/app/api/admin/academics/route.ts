import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, parseObjectId, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const CreateAcademicSchema = z.object({
  entity: z.enum(["class", "subject", "chapter"]),
  sessionYear: z.string().trim().max(20).optional().default("2026-27"),
  classId: z.string().optional(),
  subjectId: z.string().optional(),
  nameEn: z.string().trim().min(1).max(120),
  nameOd: z.string().trim().min(1).max(120),
  descriptionEn: z.string().trim().max(240).optional().default(""),
  descriptionOd: z.string().trim().max(240).optional().default(""),
  order: z.number().int().min(0).default(1),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export async function GET() {
  try {
    await requireRole("editor");
    const { classes, subjects, chapters } = await collections();
    const [cls, sub, chp] = await Promise.all([
      classes.find({}).sort({ order: 1, sessionYear: -1 }).limit(100).toArray(),
      subjects.find({}).sort({ order: 1 }).limit(200).toArray(),
      chapters.find({}).sort({ order: 1 }).limit(500).toArray(),
    ]);

    return ok({
      classes: cls.map((c) => ({ ...c, id: c._id!.toHexString() })),
      subjects: sub.map((s) => ({
        ...s,
        id: s._id!.toHexString(),
        classId: s.classId.toHexString(),
      })),
      chapters: chp.map((ch) => ({
        ...ch,
        id: ch._id!.toHexString(),
        subjectId: ch.subjectId.toHexString(),
        classId: ch.classId.toHexString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    const body = CreateAcademicSchema.parse(await req.json());
    const { classes, subjects, chapters } = await collections();
    const now = new Date();

    if (body.entity === "class") {
      const res = await classes.insertOne({
        sessionYear: body.sessionYear,
        nameEn: body.nameEn,
        nameOd: body.nameOd,
        descriptionEn: body.descriptionEn,
        descriptionOd: body.descriptionOd,
        order: body.order,
        status: body.status,
        createdAt: now,
        updatedAt: now,
      });
      await writeActivityLog({
        actorId: auth.user._id,
        actorRole: auth.user.role,
        action: "class.create",
        targetType: "class",
        targetId: res.insertedId.toHexString(),
        meta: { nameEn: body.nameEn },
        ip: getClientIp(req),
      });
      return ok({ id: res.insertedId.toHexString() }, 201);
    }

    if (body.entity === "subject") {
      if (!body.classId) return fail("MISSING_CLASS", "classId is required", 400);
      const classId = parseObjectId(body.classId, "classId");
      const res = await subjects.insertOne({
        classId,
        nameEn: body.nameEn,
        nameOd: body.nameOd,
        order: body.order,
        status: body.status,
        createdAt: now,
        updatedAt: now,
      });
      await writeActivityLog({
        actorId: auth.user._id,
        actorRole: auth.user.role,
        action: "subject.create",
        targetType: "subject",
        targetId: res.insertedId.toHexString(),
        meta: { nameEn: body.nameEn },
        ip: getClientIp(req),
      });
      return ok({ id: res.insertedId.toHexString() }, 201);
    }

    if (!body.subjectId || !body.classId) {
      return fail("MISSING_PARENT", "classId and subjectId are required", 400);
    }
    const classId = parseObjectId(body.classId, "classId");
    const subjectId = parseObjectId(body.subjectId, "subjectId");
    const res = await chapters.insertOne({
      classId,
      subjectId,
      nameEn: body.nameEn,
      nameOd: body.nameOd,
      order: body.order,
      status: body.status,
      createdAt: now,
      updatedAt: now,
    });
    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "chapter.create",
      targetType: "chapter",
      targetId: res.insertedId.toHexString(),
      meta: { nameEn: body.nameEn },
      ip: getClientIp(req),
    });
    return ok({ id: res.insertedId.toHexString() }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
