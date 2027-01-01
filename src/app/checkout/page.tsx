import { redirect } from "next/navigation";

// Online cart/checkout is retired: all orders are placed through the contact form.
export default function CheckoutPage() {
  redirect("/contact");
}
