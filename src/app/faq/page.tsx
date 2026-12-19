import { FAQS } from "@/data/catalog";

export const metadata = {
  title: "FAQ — Yozaimpex",
};

export default function FaqPage() {
  return (
    <main>
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          HELP CENTRE
        </span>
        <h1 className="d">FAQ</h1>
      </header>
      <div className="wrap">
        {FAQS.map((item) => (
          <details key={item.question} className="acc">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </main>
  );
}
