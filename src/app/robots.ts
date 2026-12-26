import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/adminlogin",
        "/api/",
        "/cart",
        "/checkout",
        "/login",
        "/profile",
        "/product",
        "/auth/",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
