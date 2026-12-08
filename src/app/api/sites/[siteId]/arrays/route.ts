import { getArrays } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/sites/[siteId]/arrays">,
) {
  const { siteId } = await params;
  return json(getArrays(siteId), `Site "${siteId}" not found`);
}
