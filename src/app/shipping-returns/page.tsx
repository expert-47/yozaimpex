export const metadata = {
  title: "Shipping & returns — Yozaimpex",
};

export default function ShippingReturnsPage() {
  return (
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          LEGAL
        </span>
        <h1 className="d">Shipping &amp; returns</h1>
        <p>Last updated: [DATE]</p>
      </header>
      <div className="prose">
        <div className="note">
          Sample text only. Have a legal professional review and adapt this before
          you launch.
        </div>
        <h2>Delivery times</h2>
        <p>
          Orders ship within 24 hours. Standard delivery takes 2 to 5 working
          days.
        </p>
        <h2>Delivery cost</h2>
        <p>
          Delivery is free on orders over $75. Otherwise a flat fee of $6
          applies.
        </p>
        <h2>Returns</h2>
        <p>
          You can return unused items in original packaging within 30 days of
          delivery.
        </p>
        <h2>Refunds</h2>
        <p>
          Refunds go back to your original payment method within 5 to 7 working
          days after we receive the return.
        </p>
        <h2>Exchanges</h2>
        <p>Need another size? Contact us and we will arrange an exchange.</p>
        <h2>Damaged items</h2>
        <p>
          If your order arrives damaged, email us a photo within 7 days and we
          will make it right.
        </p>
      </div>
    </main>
  );
}
