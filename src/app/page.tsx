import { HomeClient } from "@/components/HomeClient";
import { generateSeoMetadata } from "@/lib/page-metadata";
import { DEFAULT_SITE_DESCRIPTION } from "@/lib/site-config";

export async function generateMetadata() {
  return generateSeoMetadata("home", "/", {
    title: "Cricket, Football, Running & Training Gear UK",
    description: DEFAULT_SITE_DESCRIPTION,
  });
}

export default function HomePage() {
  return <HomeClient />;
}
