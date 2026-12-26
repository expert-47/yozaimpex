import type { CSSProperties } from "react";
import { WHATSAPP_NUMBER } from "@/lib/site-config";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://instagram.com/yozaimpex",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://facebook.com/yozaimpex",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/yozaimpex",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 4l16 16M20 4L4 20" />
      </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@yozaimpex",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2.5" y="5" width="19" height="14" rx="4" />
        <path d="M10 9l5 3-5 3z" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://tiktok.com/@yozaimpex",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 4v10a4 4 0 1 1-4-4M14 4c0 3 2 5 5 5" />
      </svg>
    ),
  },
  // Only rendered when a real business number is configured via
  // NEXT_PUBLIC_WHATSAPP_NUMBER (see SocialLinks below).
  {
    label: "WhatsApp",
    href: WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : "",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 20l1.5-4A8 8 0 1 1 8 18.5L4 20z" />
      </svg>
    ),
  },
];

export function SocialLinks({ light = false }: { light?: boolean }) {
  const style: CSSProperties | undefined = light
    ? { color: "var(--bone)", borderColor: "#cfcabd" }
    : undefined;

  const links = SOCIAL_LINKS.filter((item) => item.href);
  return (
    <div>
      {links.map((item) => (
        <a
          key={item.label}
          className="so"
          style={style}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
}
