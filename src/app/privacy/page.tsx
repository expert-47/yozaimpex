export const metadata = {
  title: "Privacy policy — Yozaimpex",
};

export default function PrivacyPage() {
  return (
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          LEGAL
        </span>
        <h1 className="d">Privacy policy</h1>
        <p>Last updated: [DATE]</p>
      </header>
      <div className="prose">
        <div className="note">
          Sample text only. Have a legal professional review and adapt this before
          you launch.
        </div>
        <h2>Information we collect</h2>
        <p>
          We collect details you give us such as your name, email, delivery
          address and order history, plus basic device and usage data when you
          browse the store.
        </p>
        <h2>How we use it</h2>
        <p>
          We use your information to process orders, provide support, improve the
          store and, with your consent, send offers and news about new drops.
        </p>
        <h2>Cookies</h2>
        <p>
          We use cookies to keep your cart, remember preferences and measure
          traffic. You can control cookies in your browser settings.
        </p>
        <h2>Sharing</h2>
        <p>
          We only share data with partners who help us deliver orders, take
          payments and run the store, and only as needed to do so.
        </p>
        <h2>Your rights</h2>
        <p>
          You can ask to access, correct or delete your personal data at any time
          by contacting hello@yozaimpex.com.
        </p>
        <h2>Contact</h2>
        <p>Questions about this policy? Email hello@yozaimpex.com.</p>
      </div>
    </main>
  );
}
