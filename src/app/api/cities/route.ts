import { CITIES } from "@/lib/cities";
import { json } from "@/lib/mock/respond";

export async function GET() {
  return json(CITIES, "No cities");
}
