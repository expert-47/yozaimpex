import { FaqList } from "@/components/FaqList";
import { PageHeader } from "@/components/PageHeader";
import { FAQS } from "@/data/catalog";

export const metadata = {
  title: "FAQ — Yozaimpex",
};

export default function FaqPage() {
  return (
    <main>
      <PageHeader kicker="HELP CENTRE" title="FAQ" />
      <FaqList items={FAQS} />
    </main>
  );
}
