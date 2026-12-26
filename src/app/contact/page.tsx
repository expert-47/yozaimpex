import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { SocialLinks } from "@/components/SocialIcons";
import { generateSeoMetadata } from "@/lib/page-metadata";
import { fetchSiteContentServer } from "@/lib/server-store";
import {
  hasRealAddress,
  hasRealEmail,
  hasRealPhone,
} from "@/lib/site-config";

export async function generateMetadata() {
  return generateSeoMetadata("contact", "/contact", {
    title: "Contact Yozaimpex",
    description:
      "Questions about an order, a cricket bat size or a team kit quote? Contact the Yozaimpex team — we reply within one business day.",
  });
}

export default async function ContactPage() {
  const siteContent = await fetchSiteContentServer();
  const showEmail = hasRealEmail(siteContent.contactEmail);
  const showPhone = hasRealPhone(siteContent.contactPhone);
  const showAddress = hasRealAddress(siteContent.contactAddress);
  const showHours = Boolean(siteContent.contactHours?.trim());

  return (
    <main>
      <PageHeader
        kicker="SAY HELLO"
        title="Contact"
        description="Questions about an order or a product? We reply within one business day."
      />

      <div className="wrap two">
        <ContactForm />

        <div>
          <h2 className="type-section-title case-normal">Find us</h2>
          {showEmail || showPhone || showAddress || showHours ? (
            <p style={{ lineHeight: 1.9 }}>
              {showEmail ? (
                <>
                  <a href={`mailto:${siteContent.contactEmail}`}>
                    {siteContent.contactEmail}
                  </a>
                  <br />
                </>
              ) : null}
              {showPhone ? (
                <>
                  {siteContent.contactPhone}
                  <br />
                </>
              ) : null}
              {showAddress ? (
                <>
                  {siteContent.contactAddress}
                  <br />
                </>
              ) : null}
              {showHours ? siteContent.contactHours : null}
            </p>
          ) : (
            <p className="mut" style={{ lineHeight: 1.8 }}>
              Message us using the form and we will get back to you within one
              business day.
            </p>
          )}
          <SocialLinks light />
          <div
            style={{
              marginTop: 24,
              borderRadius: 24,
              minHeight: 220,
              background: "linear-gradient(150deg,#2D4BFF,#0b1a73)",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
              gap: 10,
              padding: 28,
              color: "#fff",
            }}
          >
            <strong style={{ fontSize: 20 }}>Yozaimpex Customer Care</strong>
            <span style={{ opacity: 0.85 }}>
              UK orders, kit sizing advice and team kit quotes — one business
              day response.
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
