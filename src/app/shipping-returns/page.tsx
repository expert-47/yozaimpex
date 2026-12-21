import Link from "next/link";

export const metadata = {
  title: "Shipping & returns — Yoza Impex",
};

export default function ShippingReturnsPage() {
  return (
    <main>
      <header className="ph">
        <span className="mut" style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}>CUSTOMER CARE</span>
        <h1 className="d">Shipping &amp; returns</h1>
        <p>Delivery information and what to do if you need to return an item or report an order issue.</p>
      </header>
      <div className="prose">
        <h2>Shipping charges</h2>
        <p>Check your order summary for shipping charges and any free-shipping discount before placing your order.</p>
        <h2>Delivery and tracking</h2>
        <p>Delivery times can vary by destination, stock availability, and carrier. Make sure your delivery address is correct at checkout. Contact us with your order number if you need an update or if your order is marked delivered but has not arrived.</p>
        <h2>How to request a return</h2>
        <p>Contact us within 30 days of delivery to request a return for an unused item in its original packaging. Include your order number and the item you want to return. Wait for return instructions before sending it back.</p>
        <h2>Refunds and exchanges</h2>
        <p>Once we receive and check an eligible return, we’ll confirm the refund details. When the original payment method supports refunds, we’ll use it. If you paid on delivery, contact us to arrange the refund. If you need a different size or item, ask us about availability before returning your order.</p>
        <h2>Damaged or incorrect items</h2>
        <p>If your item is damaged, defective, or not what you ordered, contact us promptly. Include your order number, a description of the issue, and photos if available. This policy does not limit your rights under applicable consumer law.</p>
        <h2>Need help?</h2>
        <p>Use our <Link href="/contact">contact page</Link> for delivery questions and return instructions.</p>
      </div>
    </main>
  );
}
