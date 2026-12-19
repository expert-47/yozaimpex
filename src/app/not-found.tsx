import { MagneticLink } from "@/components/MotionPrimitives";

export const metadata = {
  title: "Page not found — Yozaimpex",
};

export default function NotFound() {
  return (
    <main>
      <div style={{ textAlign: "center", padding: "200px 5vw 60px" }}>
        <h1
          className="d"
          style={{ fontSize: "clamp(100px,25vw,360px)", color: "var(--heat)" }}
        >
          404
        </h1>
        <p className="mut" style={{ fontSize: 20 }}>
          Offside! This page does not exist.
        </p>
        <MagneticLink href="/" className="btn">
          Back to home
        </MagneticLink>
      </div>
    </main>
  );
}
