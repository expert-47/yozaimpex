import { useId } from "react";

interface BrandLogoProps {
  variant?: "adaptive" | "dark";
  size?: "sm" | "md" | "lg";
}

export function BrandMark({
  variant = "adaptive",
  size = 28,
}: {
  variant?: "adaptive" | "dark";
  size?: number;
}) {
  const maskId = useId();
  const isAdaptive = variant === "adaptive";

  if (isAdaptive) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0, display: "block" }}
      >
        <defs>
          <mask id={maskId}>
            <rect width="64" height="64" fill="white" />
            <polygon points="15,15 26,15 32,26 26,35" fill="black" />
            <polygon
              points="39,15 50,15 37,35 37,49 27,49 27,35"
              fill="black"
            />
          </mask>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, display: "block" }}
    >
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#171B22" />
      <polygon points="15,15 26,15 32,26 26,35" fill="#2D4BFF" />
      <polygon points="39,15 50,15 37,35 37,49 27,49 27,35" fill="#D6FF3F" />
    </svg>
  );
}

export function BrandLogo({
  variant = "adaptive",
  size = "md",
}: BrandLogoProps) {
  const iconSize = size === "lg" ? 36 : size === "sm" ? 24 : 28;
  const fontSize = size === "lg" ? 44 : size === "sm" ? 24 : 30;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size === "lg" ? 12 : 9,
      }}
    >
      <BrandMark variant={variant} size={iconSize} />
      <span className="d" style={{ fontSize, letterSpacing: "0.02em" }}>
        Yozaimpex
      </span>
    </span>
  );
}
