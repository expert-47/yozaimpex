import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Terms & Conditions",
  description:
    "Yozaimpex terms and conditions: GBP prices including VAT where applicable, orders, accounts, delivery, returns and your UK consumer rights.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main>
      <PageHeader
        kicker="STORE POLICIES"
        title="Terms & conditions"
        description="What to expect when you browse the store, create an account, or place an order."
      />
      <div className="prose">
        <h2>Products and availability</h2>
        <p>Product listings describe the items available in our store. Colors may appear different depending on your screen. Products and options are subject to availability.</p>
        <h2>Prices and orders</h2>
        <p>Orders are placed directly with our team using the enquiry form or contact details on our <Link href="/contact">contact page</Link>. All prices are shown in pounds sterling (GBP), including VAT where applicable. We confirm the items, quantities, delivery address, delivery charges, total and available payment methods with you before your order is finalised. If an item is unavailable or there is a pricing error, we will contact you about your options.</p>
        <h2>Your account</h2>
        <p>Keep your sign-in details secure and make sure your contact and delivery information is accurate. Contact us if you think someone has accessed your account without permission.</p>
        <h2>Shipping, returns, and refunds</h2>
        <p>See <Link href="/shipping-returns">Shipping &amp; returns</Link> for delivery information and how to request help with an order. Nothing in these terms limits any consumer rights that cannot be waived under applicable law.</p>
        <h2>Use of the website</h2>
        <p>Do not interfere with the store, use it for unlawful activity, or submit misleading information. Site content, including original graphics and branding, may not be reused without permission except as allowed by law.</p>
        <h2>Questions about an order</h2>
        <p>Use our <Link href="/contact">contact page</Link> and include your order number so we can help.</p>
      </div>
    </main>
  );
}
