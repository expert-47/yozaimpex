"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent, type ReactNode } from "react";
import { getUnsplashUrl } from "@/data/catalog";

interface RevealProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
}

/** Section / block reveal matching MOTION.md: fade + rise 60px. */
export function Reveal({ children, delay = 0, className, ...rest }: RevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...(rest as Record<string, unknown>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

function useMagnetic(strengthX = 0.25, strengthY = 0.35) {
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 150, damping: 15 });
  const y = useSpring(rawY, { stiffness: 150, damping: 15 });

  const onPointerMove = (e: MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left - rect.width / 2) * strengthX);
    rawY.set((e.clientY - rect.top - rect.height / 2) * strengthY);
  };

  const onPointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return {
    style: reduced ? undefined : { x, y },
    onPointerMove,
    onPointerLeave,
  };
}

interface MagneticButtonProps extends HTMLMotionProps<"button"> {
  children: ReactNode;
}

export function MagneticButton({ children, className = "btn", ...rest }: MagneticButtonProps) {
  const mag = useMagnetic();

  return (
    <motion.button
      className={className}
      style={{ ...mag.style, ...rest.style }}
      onPointerMove={mag.onPointerMove}
      onPointerLeave={mag.onPointerLeave}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

interface MagneticLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const MotionLink = motion.create(Link);

export function MagneticLink({
  href,
  children,
  className = "btn",
  style,
}: MagneticLinkProps) {
  const mag = useMagnetic();

  return (
    <MotionLink
      href={href}
      className={className}
      style={{ ...mag.style, ...style }}
      onPointerMove={mag.onPointerMove}
      onPointerLeave={mag.onPointerLeave}
    >
      {children}
    </MotionLink>
  );
}

interface SmartImageProps {
  src?: string;
  imageIndexOrId: number | string;
  alt?: string;
  width?: number;
  className?: string;
  priority?: boolean;
}

/** Renders an image (custom URL or Unsplash fallback) that gracefully disappears on error. */
export function SmartImage({
  src,
  imageIndexOrId,
  alt = "",
  width = 800,
  className,
  priority = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  const resolvedSrc = src?.trim() ? src : getUnsplashUrl(imageIndexOrId, width);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill
      unoptimized
      priority={priority}
      sizes="(max-width: 768px) 80vw, 40vw"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
