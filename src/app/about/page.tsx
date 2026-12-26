import { PageHeader } from "@/components/PageHeader";
import { MagneticLink, Reveal, SmartImage } from "@/components/MotionPrimitives";
import { TEAM_MEMBERS } from "@/data/catalog";
import { generateSeoMetadata } from "@/lib/page-metadata";

export async function generateMetadata() {
  return generateSeoMetadata("about", "/about", {
    title: "About Yozaimpex",
    description:
      "Made by athletes, for athletes. Learn the Yozaimpex story — sports gear tested on real pitches, tracks and courts, with fair GBP prices.",
  });
}

export default function AboutPage() {
  return (
    <main>
      <PageHeader kicker="OUR STORY" title="Made by athletes, for athletes" />

      <section className="sp" style={{ marginTop: 20 }}>
        <div className="bi" id="ab">
          <SmartImage imageIndexOrId={5} alt="Yozaimpex athletes" width={900} priority />
        </div>
        <div>
          <p className="page-lead">
            Yozaimpex started with a simple idea: great sports gear should be
            accessible to every player, from weekend legends to academy stars.
          </p>
          <p className="mut" style={{ lineHeight: 1.8 }}>
            We test every product on real pitches, tracks and courts, and we work
            with trusted manufacturers to keep quality high and prices fair.
          </p>
          <MagneticLink href="/shop" className="btn">
            Shop the range
          </MagneticLink>
        </div>
      </section>

      <section className="sec">
        <div className="sh">
          <h2 className="type-section-title">What we stand for</h2>
        </div>
        <div
          className="pgrid"
          style={{ gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}
        >
          <Reveal className="box">
            <b className="type-card-title" style={{ color: "var(--heat)" }}>
              Performance
            </b>
            <p className="mut">Gear tested in real match conditions.</p>
          </Reveal>
          <Reveal className="box" delay={0.08}>
            <b className="type-card-title" style={{ color: "var(--heat)" }}>
              Durability
            </b>
            <p className="mut">Built to survive season after season.</p>
          </Reveal>
          <Reveal className="box" delay={0.16}>
            <b className="type-card-title" style={{ color: "var(--heat)" }}>
              Community
            </b>
            <p className="mut">We back local clubs and young talent.</p>
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="sh">
          <h2 className="type-section-title">The team</h2>
        </div>
        <div
          className="pgrid"
          id="tm"
          style={{ gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}
        >
          {TEAM_MEMBERS.map((member, idx) => (
            <Reveal key={member.name} className="mem" delay={idx * 0.06}>
              <div className="t">
                <SmartImage
                  imageIndexOrId={member.imageIndex}
                  alt={member.name}
                  width={700}
                />
              </div>
              <b>{member.name}</b>
              <br />
              <span className="mut">{member.role}</span>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
