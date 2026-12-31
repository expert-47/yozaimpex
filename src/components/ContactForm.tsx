"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";

interface ContactFormValues {
  name: string;
  email: string;
  message: string;
  company: string;
}

export function ContactForm() {
  const { showToast } = useStore();
  const [sending, setSending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: { name: "", email: "", message: "", company: "" },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not send your message.");
      }
      showToast("Message sent ✓");
      reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="box" onSubmit={handleSubmit(onSubmit)} noValidate>
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: -9999, opacity: 0, height: 0 }}
        {...register("company")}
      />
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
        style={{ border: 0, marginTop: 20 }}
        disabled={sending}
      >
        {sending ? "Sending…" : "Send message"}
      </MagneticButton>
    </form>
  );
}
