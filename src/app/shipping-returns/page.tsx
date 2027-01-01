import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/page-metadata";

export const metadata = buildMetadata({
  title: "Shipping & Returns",
  description:
    "UK delivery times and costs, 14-day cancellation rights, 30-day returns promise, return postage terms and faulty-item rights at Yozaimpex.",
  path: "/shipping-returns",
});

export default function ShippingReturnsPage() {
  return (
    <main>
      <PageHeader
        kicker="CUSTOMER CARE"
        title="Shipping & returns"
        description="Delivery information, your UK cancellation and returns rights, and what to do if something arrives damaged or incorrect."
      />
      <div className="prose">
        <h2>How to place an order</h2>
        <p>
          Orders are placed directly with our team rather than through an online
          shopping cart. Tap <strong>Enquire now</strong> on any product, or use
          our <Link href="/contact">contact page</Link> and tell us the product,
          size, colour and quantity you need. We will confirm stock, the
          delivery charge, your delivery address and payment details with you
          before your order is finalised.
        </p>
        <h2>Delivery charges and times</h2>
        <p>
          Standard UK delivery is £6, and it is free on orders over £75. Our
          team confirms your exact delivery charge and delivery address with
          you when you place your order. Orders with stock available are
          dispatched within one working day (Monday–Friday) and typically
          arrive within 2–5 working days. You will receive a tracking link by
          email as soon as your order ships.
        </p>
        <h2>Prices and VAT</h2>
        <p>
          All prices are shown in pounds sterling (GBP), including VAT where
          applicable. Your order total and payment details are confirmed by our
          team before you pay — no extra taxes are added afterwards.
        </p>
        <h2>Your right to cancel (14 days)</h2>
        <p>
          If you are a consumer buying in the UK, you can cancel your order
          within 14 days of receiving your goods under the Consumer Contracts
          Regulations 2013. To cancel, contact us via our{" "}
          <Link href="/contact">contact page</Link> with your order number
          within that 14-day period. You must return the goods within 14 days
          of telling us you wish to cancel, and we will refund you within 14
          days of receiving the returned goods (or of receiving evidence you
          have sent them back), using your original payment method where
          possible. You are responsible for the direct cost of returning the
          goods unless the item is faulty or not as described — see below.
          Items must be returned undamaged and unused beyond trying them on;
          we may reduce refunds for items diminished in value by handling
          beyond what is necessary. Personalised or custom-made items (such
          as printed team kits) are exempt from the right to cancel unless
          faulty.
        </p>
        <h2>Our 30-day returns promise</h2>
        <p>
          On top of your statutory rights, you can return unused items in
          their original packaging within 30 days of delivery for a refund or
          exchange. Contact us first with your order number and wait for
          return instructions before sending anything back. Return postage
          for change-of-mind returns is paid by you — please keep proof of
          postage, as we cannot refund items lost in transit to us. Once we
          receive and check an eligible return, we will confirm the refund
          details and use your original payment method where it supports
          refunds. If you paid on delivery, contact us to arrange the refund.
          For a different size or item, ask about availability before
          returning your order.
        </p>
        <h2>Faulty, damaged or incorrect items</h2>
        <p>
          The Consumer Rights Act 2015 gives you the right to a repair,
          replacement or refund for goods that are faulty, damaged or not as
          described — including a short-term right to reject faulty goods
          within 30 days. If your item arrives damaged, defective or not what
          you ordered, contact us promptly with your order number, a
          description of the issue and photos if available. We will cover the
          return postage for faulty or incorrect items. Nothing in this
          policy limits your statutory consumer rights.
        </p>
        <h2>How to request a return</h2>
        <ol>
          <li>
            Contact us within 14 days (to cancel) or 30 days (to return) of
            delivery with your order number and the item you want to return.
          </li>
          <li>Wait for our return instructions and address.</li>
          <li>
            Pack the item securely with its packaging where possible and keep
            proof of postage.
          </li>
          <li>
            We will confirm your refund or exchange once the return arrives
            and has been checked.
          </li>
        </ol>
        <h2>Need help?</h2>
        <p>
          Use our <Link href="/contact">contact page</Link> for delivery
          questions, return instructions or order issues — include your order
          number so we can help quickly.
        </p>
      </div>
    </main>
  );
}
