import { getPanels } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/arrays/[arrayId]/panels">,
) {
  const { arrayId } = await params;
  return json(getPanels(arrayId), `Array "${arrayId}" not found`);
}
