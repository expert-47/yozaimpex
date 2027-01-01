import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Yozaimpex handles your personal information when you browse, enquire or contact us in the UK — accounts, product enquiries, orders, reviews and your choices.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main>
      <PageHeader
        kicker="STORE POLICIES"
        title="Privacy policy"
        description="How Yozaimpex handles personal information when you browse, enquire, or contact us."
      />
      <div className="prose">
        <h2>Information we collect</h2>
        <p>We collect the information you provide when you create an account, submit a product enquiry or contact form, place an order with our team, submit a review, or sign up for our newsletter. This may include your name, email address, delivery address, the products, sizes, colours and quantities you enquire about, order details, and the contents of your message.</p>
        <h2>How we use your information</h2>
        <p>We use this information to respond to product enquiries and prepare order quotes, manage accounts, fulfil orders, send order and account messages, respond to support requests, and protect the store from misuse. Orders are arranged directly with our team — we do not collect payment card details on this website. If you sign in with Google, we receive the account information needed to sign you in and set up your store profile.</p>
        <h2>Cookies and browser storage</h2>
        <p>We use cookies and browser storage to keep you signed in. You can clear or block stored data in your browser settings, but some features may stop working as expected.</p>
        <h2>Who we share information with</h2>
        <p>We may share relevant details with providers that help us run the store, authenticate accounts, deliver orders, or process payments you arrange with our team. We may also disclose information when legally required.</p>
        <h2>Retention and your choices</h2>
        <p>We keep information as needed to provide our services and meet recordkeeping or other legal obligations. Depending on the law that applies, you may be able to request access, correction, or deletion of your information.</p>
        <h2>Contact us</h2>
        <p>For questions about this policy or to make a privacy request, use our <Link href="/contact">contact page</Link>.</p>
      </div>
    </main>
  );
}
