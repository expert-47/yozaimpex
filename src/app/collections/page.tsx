import { CollectionsContent } from "@/components/CollectionsContent";
import { PageHeader } from "@/components/PageHeader";
import { generateSeoMetadata } from "@/lib/page-metadata";

export async function generateMetadata() {
  return generateSeoMetadata("collections", "/collections", {
    title: "Sportswear Collections",
    description:
      "Hand-picked Yozaimpex collections for every game and every season — match day football, summer running, cricket season and winter training.",
  });
}

export default function CollectionsPage() {
  return (
    <main>
      <PageHeader
        kicker="CURATED EDITS"
        title="Collections"
        description="Hand-picked edits for every game and every season."
      />
      <CollectionsContent />
    </main>
  );
}
