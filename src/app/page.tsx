import { redirect } from "next/navigation";
import { DEFAULT_CITY_ID } from "@/lib/config";

export default function Home() {
  redirect(`/${DEFAULT_CITY_ID}`);
}
