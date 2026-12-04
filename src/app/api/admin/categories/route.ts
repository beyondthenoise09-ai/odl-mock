import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, fail, handleApiError, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const CategorySchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().trim().min(1).max(80),
  nameOd: z.string().trim().min(1).max(80),
  descriptionEn: z.string().trim().max(160).default(""),
  descriptionOd: z.string().trim().max(160).default(""),
  iconKey: z.string().trim().max(40).default("book-open"),
  iconImageKey: z.string().trim().nullable().optional(),
  order: z.number().int().min(0).default(10),
  enabled: z.boolean().default(true),
  showOnHome: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireRole("editor");
    const { categories } = await collections();
    const items = await categories.find({}).sort({ order: 1 }).limit(50).toArray();
    return ok({
      categories: items.map((c) => ({
        ...c,
        id: c._id!.toHexString(),
        iconImageUrl: c.iconImageKey ? `/api/public/media/${encodeURI(c.iconImageKey)}` : null,
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireRole("editor");
    const body = CategorySchema.parse(await req.json());
    const { categories } = await collections();

    const exists = await categories.findOne({ slug: body.slug });
    if (exists) {
      return fail("SLUG_EXISTS", "A category with this slug already exists", 409);
    }

    const now = new Date();
    const res = await categories.insertOne({
      ...body,
      iconImageKey: body.iconImageKey ?? null,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "category.create",
      targetType: "category",
      targetId: res.insertedId.toHexString(),
      meta: { slug: body.slug, nameEn: body.nameEn },
      ip: getClientIp(req),
    });

    return ok({ id: res.insertedId.toHexString() }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
