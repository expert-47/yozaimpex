export const metadata = {
  title: "Terms & conditions — Yozaimpex",
};

export default function TermsPage() {
  return (
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          LEGAL
        </span>
        <h1 className="d">Terms &amp; conditions</h1>
        <p>Last updated: [DATE]</p>
      </header>
      <div className="prose">
        <div className="note">
          Sample text only. Have a legal professional review and adapt this before
          you launch.
        </div>
        <h2>Acceptance</h2>
        <p>
          By using Yozaimpex you agree to these terms. If you do not agree, please
          do not use the store.
        </p>
        <h2>Orders and pricing</h2>
        <p>
          All orders are subject to availability. Prices may change without
          notice and are shown in the currency at checkout.
        </p>
        <h2>Payment</h2>
        <p>
          Payment is due at checkout unless cash on delivery is selected. We may
          cancel orders that fail verification.
        </p>
        <h2>Accounts</h2>
        <p>
          You are responsible for keeping your login details safe and for activity
          under your account.
        </p>
        <h2>Intellectual property</h2>
        <p>
          All content, logos and images on this site belong to Yozaimpex or its
          licensors and may not be reused without permission.
        </p>
        <h2>Liability</h2>
        <p>
          To the extent allowed by law, we are not liable for indirect losses
          arising from use of the store.
        </p>
        <h2>Changes</h2>
        <p>
          We may update these terms from time to time. Continued use means you
          accept the updated terms.
        </p>
      </div>
    </main>
  );
}
