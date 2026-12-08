import { getCities } from "@/lib/mock/data";
import { json } from "@/lib/mock/respond";

export async function GET() {
  return json(getCities(), "No cities");
}
