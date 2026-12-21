import Link from "next/link";

export const metadata = {
  title: "Terms & conditions — Yoza Impex",
};

export default function TermsPage() {
  return (
    <main>
      <header className="ph">
        <span className="mut" style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}>STORE POLICIES</span>
        <h1 className="d">Terms &amp; conditions</h1>
        <p>What to expect when you browse the store, create an account, or place an order.</p>
      </header>
      <div className="prose">
        <h2>Products and availability</h2>
        <p>Product listings describe the items available in our store. Colors may appear different depending on your screen. Products and options are subject to availability.</p>
        <h2>Prices and orders</h2>
        <p>Review the items, quantities, delivery address, and total before placing an order. The applicable prices, delivery charges, and available payment methods are shown at checkout. If an item is unavailable or there is a pricing error, we may contact you about your options.</p>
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
