import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Yozaimpex handles your personal information when you browse, shop or contact us in the UK — accounts, orders, reviews and your choices.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main>
      <PageHeader
        kicker="STORE POLICIES"
        title="Privacy policy"
        description="How Yozaimpex handles personal information when you browse, shop, or contact us."
      />
      <div className="prose">
        <h2>Information we collect</h2>
        <p>We collect the information you provide when you create an account, place an order, submit a review, or contact us. This may include your name, email address, delivery address, order details, and the contents of your message.</p>
        <h2>How we use your information</h2>
        <p>We use this information to manage accounts, fulfill orders, send order and account messages, respond to support requests, and protect the store from misuse. If you sign in with Google, we receive the account information needed to sign you in and set up your store profile.</p>
        <h2>Cookies and browser storage</h2>
        <p>We use cookies and browser storage to keep you signed in and remember your cart. You can clear or block stored data in your browser settings, but some features may stop working as expected.</p>
        <h2>Who we share information with</h2>
        <p>We may share relevant details with providers that help us run the store, authenticate accounts, process payments where applicable, or deliver orders. We may also disclose information when legally required.</p>
        <h2>Retention and your choices</h2>
        <p>We keep information as needed to provide our services and meet recordkeeping or other legal obligations. Depending on the law that applies, you may be able to request access, correction, or deletion of your information.</p>
        <h2>Contact us</h2>
        <p>For questions about this policy or to make a privacy request, use our <Link href="/contact">contact page</Link>.</p>
      </div>
    </main>
  );
}
