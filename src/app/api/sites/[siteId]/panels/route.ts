import { getPanels } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/sites/[siteId]/panels">,
) {
  const { siteId } = await params;
  return json(getPanels(siteId), `Site "${siteId}" not found`);
}
