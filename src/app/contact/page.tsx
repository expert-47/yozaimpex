import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";
import { SocialLinks } from "@/components/SocialIcons";
import { generateSeoMetadata } from "@/lib/page-metadata";
import { fetchSiteContentServer } from "@/lib/server-store";
import { parseEnquiryDetails } from "@/lib/product-enquiry";
import {
  hasRealAddress,
  hasRealEmail,
  hasRealPhone,
} from "@/lib/site-config";

export async function generateMetadata() {
  return generateSeoMetadata("contact", "/contact", {
    title: "Contact Yozaimpex",
    description:
      "Enquire about a product or place an order directly with the Yozaimpex team. Questions about sizing, delivery or team kit quotes? We reply within one business day.",
  });
}

// Reads ?product=... on product enquiry links so the form is server-rendered
// with the requested item already filled in.
export const instant = false;

type ContactSearchParams = Record<string, string | string[] | undefined>;

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const item = Array.isArray(value) ? value[0] : value;
    if (typeof item === "string") query.set(key, item);
  }
  const enquiry = parseEnquiryDetails(query);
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
        description="Want to order a product or ask us a question? Send an enquiry and our team will reply within one business day."
      />

      <div className="wrap two">
        <ContactForm enquiry={enquiry} />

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
            <strong style={{ fontSize: 20 }}>Order direct with our team</strong>
            <span style={{ opacity: 0.85 }}>
              Tap &ldquo;Enquire now&rdquo; on any product, or tell us what you
              need here. We confirm availability, delivery and payment with you
              directly — one business day response.
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
