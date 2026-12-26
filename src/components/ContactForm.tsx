"use client";

import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { MagneticButton } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";

interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export function ContactForm() {
  const { showToast } = useStore();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: { name: "", email: "", message: "" },
  });

  const onSubmit = () => {
    showToast("Message sent ✓");
    reset();
  };

  return (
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
        style={{ border: 0, marginTop: 20 }}
      >
        Send message
      </MagneticButton>
    </form>
  );
}
