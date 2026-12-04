import { ok, handleApiError } from "@/lib/api/response";
import { revokeCurrentSession } from "@/lib/auth/session";

export async function POST() {
  try {
    await revokeCurrentSession();
    return ok({ loggedOut: true });
  } catch (err) {
    return handleApiError(err);
  }
}
