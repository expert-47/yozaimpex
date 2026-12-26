"use client";

import { Reveal } from "@/components/MotionPrimitives";

export function FaqList({
  items,
}: {
  items: ReadonlyArray<{ question: string; answer: string }>;
}) {
  return (
    <div className="wrap">
      {items.map((item, idx) => (
        <Reveal key={item.question} delay={Math.min(idx * 0.04, 0.32)}>
          <details className="acc">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        </Reveal>
      ))}
    </div>
  );
}