import { getAreas } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/cities/[cityId]/areas">,
) {
  const { cityId } = await params;
  return json(getAreas(cityId), `City "${cityId}" not found`);
}
