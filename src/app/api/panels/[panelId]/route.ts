import { getPanel } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/panels/[panelId]">,
) {
  const { panelId } = await params;
  return json(getPanel(panelId), `Panel "${panelId}" not found`);
}
