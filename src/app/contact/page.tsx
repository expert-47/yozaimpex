"use client";

import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { PageSeoSync } from "@/components/PageSeoSync";
import { SocialLinks } from "@/components/SocialIcons";
import { useStore } from "@/context/StoreContext";

interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export default function ContactPage() {
  const { showToast, siteContent } = useStore();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    defaultValues: { name: "", email: "", message: "" },
  });

  const onSubmit = () => {
    showToast("Message sent ✓");
    reset();
  };

  return (
    <main>
      <PageSeoSync pageKey="contact" />
      <header className="ph">
        <span
          className="mut"
          style={{ fontWeight: 600, letterSpacing: ".12em", fontSize: 13 }}
        >
          SAY HELLO
        </span>
        <h1 className="d">Contact</h1>
        <p>
          Questions about an order or a product? We reply within one business
          day.
        </p>
      </header>

      <div className="wrap two">
        <form className="box" onSubmit={handleSubmit(onSubmit)} noValidate>
          <FieldLabel htmlFor="n" label="Name" required />
          <input
            className={`fi ${errors.name ? "fi-err" : ""}`}
            id="n"
            type="text"
            {...register("name", { required: "Your name is required." })}
          />
          <FieldError message={errors.name?.message} />

          <FieldLabel htmlFor="e" label="Email" required />
          <input
            className={`fi ${errors.email ? "fi-err" : ""}`}
            id="e"
            type="email"
            {...register("email", {
              required: "Email address is required.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Enter a valid email address.",
              },
            })}
          />
          <FieldError message={errors.email?.message} />

          <FieldLabel htmlFor="m" label="Message" required />
          <textarea
            className={`fi ${errors.message ? "fi-err" : ""}`}
            id="m"
            {...register("message", {
              required: "Please write a message.",
              minLength: {
                value: 10,
                message: "Message should be at least 10 characters.",
              },
            })}
          />
          <FieldError message={errors.message?.message} />

          <MagneticButton
            type="submit"
            className="btn"
            disabled={isSubmitting}
            style={{ border: 0, marginTop: 20 }}
          >
            Send message
          </MagneticButton>
        </form>

        <div>
          <h2 className="d" style={{ fontSize: 44 }}>
            Find us
          </h2>
          <p style={{ lineHeight: 1.9 }}>
            {siteContent.contactEmail}
            <br />
            {siteContent.contactPhone}
            <br />
            {siteContent.contactAddress}
            <br />
            {siteContent.contactHours}
          </p>
          <SocialLinks light />
          <div
            style={{
              marginTop: 24,
              borderRadius: 24,
              minHeight: 220,
              background: "linear-gradient(150deg,#2D4BFF,#0b1a73)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 600,
            }}
          >
            Map placeholder
          </div>
        </div>
      </div>
    </main>
  );
}
