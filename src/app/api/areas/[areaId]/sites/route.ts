import { getSites } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/areas/[areaId]/sites">,
) {
  const { areaId } = await params;
  return json(getSites(areaId), `Area "${areaId}" not found`);
}
