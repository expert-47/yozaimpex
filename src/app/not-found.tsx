import { MagneticLink } from "@/components/MotionPrimitives";

export const metadata = {
  title: "Page not found — Yozaimpex",
};

export default function NotFound() {
  return (
    <main>
      <div className="store-status">
        <h1 className="store-page-title">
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
