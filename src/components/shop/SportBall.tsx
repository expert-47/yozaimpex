const KINDS: Record<string, string> = { Cricket: "cricket", Football: "football", Hockey: "hockey", Basketball: "basketball", Running: "runner", Training: "plate" };

export function SportBall({ sport }: { sport: string }) {
  const kind = KINDS[sport] ?? "football";
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {kind === "cricket" && (<><circle cx="50" cy="50" r="46" fill="#a3121a" /><path d="M20 15q45 30 60 70M14 22q45 30 60 70" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" /></>)}
      {kind === "football" && (<><circle cx="50" cy="50" r="46" fill="#fff" stroke="#101318" strokeWidth="4" /><path d="M50 32l18 13-7 21H39l-7-21zM50 4v28M94 37l-26 8M78 87L61 66M22 87l17-21M6 37l26 8" fill="#101318" stroke="#101318" strokeWidth="4" /></>)}
      {kind === "hockey" && (<><circle cx="50" cy="50" r="46" fill="#f4f6f8" />{[30, 50, 70].flatMap((x) => [30, 50, 70].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#c5ccd6" />))}</>)}
      {kind === "basketball" && (<><circle cx="50" cy="50" r="46" fill="#e2701d" /><path d="M4 50h92M50 4v92M18 18q30 32 0 64M82 18q-30 32 0 64" fill="none" stroke="#1b1008" strokeWidth="3" /></>)}
      {kind === "runner" && (<><circle cx="50" cy="54" r="42" fill="#101318" stroke="#d6ff3f" strokeWidth="6" /><path d="M50 54V28M50 54l18 10M38 6h24" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></>)}
      {kind === "plate" && (<><circle cx="50" cy="50" r="46" fill="#22262d" stroke="#ff4d6d" strokeWidth="5" /><circle cx="50" cy="50" r="12" fill="#cfd4dc" /><path d="M50 14v14M50 72v14M14 50h14M72 50h14" stroke="#cfd4dc" strokeWidth="6" /></>)}
    </svg>
  );
}
