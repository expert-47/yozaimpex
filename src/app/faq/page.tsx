import { FaqList } from "@/components/FaqList";
import { PageHeader } from "@/components/PageHeader";
import { FAQS } from "@/data/catalog";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata } from "@/lib/page-metadata";
import { buildFaqPage } from "@/lib/structured-data";

export const metadata = buildMetadata({
  title: "FAQ",
  description:
    "Delivery times, GBP pricing and VAT, returns and your 14-day cancellation rights, sizing help and custom football team kits — Yozaimpex FAQs.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <main>
      <PageHeader kicker="HELP CENTRE" title="FAQ" />
      <FaqList items={FAQS} />
      <JsonLd data={buildFaqPage(FAQS)} />
    </main>
  );
}
