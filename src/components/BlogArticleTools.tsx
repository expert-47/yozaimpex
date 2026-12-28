"use client";

import { useEffect, useRef, useState } from "react";
import type { BlogHeading } from "@/lib/blog-utils";
import styles from "./BlogArticle.module.css";

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4" />
    </svg>
  );
}

export function ArticleContents({ headings }: { headings: BlogHeading[] }) {
  const [active, setActive] = useState(headings[0]?.id || "");

  useEffect(() => {
    if (!headings.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0].id;
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= 155) current = heading.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  if (!headings.length) return null;

  const links = (mobile = false) => {
    let section = 0;
    return (
      <ol className={styles.tocList}>
        {headings.map((heading) => {
          if (heading.level === 2) section++;
          return (
            <li key={heading.id} className={heading.level === 3 ? styles.tocSub : undefined}>
              <a
                href={`#${encodeURIComponent(heading.id)}`}
                aria-current={active === heading.id ? "location" : undefined}
                onClick={() => {
                  setActive(heading.id);
                  if (mobile) {
                    const disclosure = document.getElementById("article-toc-mobile");
                    if (disclosure instanceof HTMLDetailsElement) disclosure.open = false;
                  }
                }}
              >
                {heading.level === 2 ? <span className={styles.tocNumber} aria-hidden="true">{String(section).padStart(2, "0")}</span> : <span className={styles.tocNumber} aria-hidden="true">—</span>}
                <span>{heading.text}</span>
              </a>
            </li>
          );
        })}
      </ol>
    );
  };

  return (
    <>
      <nav className={styles.tocDesktop} aria-label="On this page">
        <div className={styles.tocHeading}><span /> On this page</div>
        {links()}
      </nav>
      <details className={styles.tocMobile} id="article-toc-mobile">
        <summary><span><span className={styles.tocMarker} /> On this page</span><ChevronIcon /></summary>
        <nav aria-label="On this page">{links(true)}</nav>
      </details>
    </>
  );
}

export function ShareArticle() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const [url, setUrl] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = async () => {
    const current = window.location.href.split("#")[0];
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(current);
        copied = true;
      }
    } catch { /* Use the legacy copy fallback below. */ }

    if (!copied) {
      const field = document.createElement("textarea");
      field.value = current;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand("copy"); } catch { /* Show a selectable link if copying is blocked. */ }
      field.remove();
    }

    if (timer.current) clearTimeout(timer.current);
    if (copied) {
      setStatus("copied");
      timer.current = setTimeout(() => setStatus("idle"), 3000);
    } else {
      setUrl(current);
      setStatus("error");
    }
  };

  return (
    <div className={styles.shareWrap}>
      <button type="button" className={styles.share} onClick={copy} aria-label={status === "copied" ? "Article link copied" : "Share article"}>
        <ShareIcon /><span>{status === "copied" ? "Link copied!" : "Share article"}</span>
      </button>
      <span className={styles.srOnly} role="status" aria-live="polite">{status === "copied" ? "Article link copied to clipboard." : ""}</span>
      {status === "error" ? <label className={styles.shareFallback}>Copy this link<input value={url} readOnly onFocus={(event) => event.currentTarget.select()} /></label> : null}
    </div>
  );
}
