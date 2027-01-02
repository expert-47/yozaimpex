export type AdminSection =
  | "orders"
  | "users"
  | "products"
  | "reviews"
  | "categories"
  | "blogs"
  | "promotions"
  | "inbox"
  | "subscribers"
  | "seo";

export const ADMIN_SECTIONS: Record<
  AdminSection,
  { label: string; heading: string; subtitle: string; href: string }
> = {
  orders: {
    label: "Orders",
    href: "/admin/orders",
    heading: "Orders & Fulfillment",
    subtitle:
      "Review new and completed orders, inspect items, and advance delivery statuses.",
  },
  users: {
    label: "Users",
    href: "/admin/users",
    heading: "Registered Accounts",
    subtitle:
      "Monitor customer signups, linked order totals, admin roles, and account access.",
  },
  products: {
    label: "Products",
    href: "/admin/products",
    heading: "Product Catalog",
    subtitle:
      "Create, edit, price, and upload photography for every item in the store.",
  },
  reviews: {
    label: "Reviews",
    href: "/admin/reviews",
    heading: "Customer Reviews",
    subtitle:
      "Read every product review, search by customer, sort the list, and remove inappropriate content.",
  },
  categories: {
    label: "Categories",
    href: "/admin/categories",
    heading: "Sport Categories",
    subtitle:
      "Create the categories in your shop and the subcategories customers browse inside each one — cards, visibility and order included.",
  },
  blogs: {
    label: "Blogs",
    href: "/admin/blogs",
    heading: "Journal & Stories",
    subtitle:
      "Compose rich-text articles, cover images, and per-post SEO descriptions.",
  },
  promotions: {
    label: "Promotions",
    href: "/admin/promotions",
    heading: "Home Sale Promotions",
    subtitle:
      "Manage limited-time sale banners, countdowns, and carousel slides on the home page.",
  },
  inbox: {
    label: "Contact inbox",
    href: "/admin/inbox",
    heading: "Contact inbox",
    subtitle:
      "Read contact form and IMAP messages, reply from contact@yozaimpex.com, and archive threads.",
  },
  subscribers: {
    label: "Subscribers",
    href: "/admin/subscribers",
    heading: "Newsletter subscribers",
    subtitle:
      "View footer signups, send welcome codes from promotions, and email your list.",
  },
  seo: {
    label: "Site & SEO",
    href: "/admin/seo",
    heading: "Site Content & SEO",
    subtitle:
      "Control global hero copy, shipping fees, contact details, and page meta tags.",
  },
};

export const ADMIN_SECTION_ORDER: AdminSection[] = [
  "orders",
  "users",
  "products",
  "reviews",
  "categories",
  "blogs",
  "promotions",
  "inbox",
  "subscribers",
  "seo",
];

/** Maps `/admin/<slug>` to a section; unknown roots fall back to orders. */
export function sectionFromPathname(pathname: string | null): AdminSection {
  const slug = pathname?.split("/")[2] ?? "";
  return (ADMIN_SECTION_ORDER as string[]).includes(slug)
    ? (slug as AdminSection)
    : "orders";
}
