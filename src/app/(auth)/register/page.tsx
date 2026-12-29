"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/misc";
import { useUI } from "@/lib/store";

interface Form { name: string; email: string; password: string }

export default function RegisterPage() {
  const router = useRouter();
  const landingScreen = useUI((s) => s.landingScreen);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(data: Form) {
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      router.push(landingScreen);
      return;
    }
    const body = await res.json().catch(() => ({}));
    setError(body.email?.[0] ?? body.password?.[0] ?? body.detail ?? "Couldn't create your account.");
  }

  return (
    <>
      <h1>Create an account</h1>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
        <Field label="Full name" error={errors.name?.message}><input autoComplete="name" className="input" {...register("name", { required: "Enter your name" })} /></Field>
        <Field label="Email" error={errors.email?.message}><input type="email" autoComplete="email" className="input" {...register("email", { required: "Enter your email" })} /></Field>
        <Field label="Password, at least 8 characters" error={errors.password?.message}><input type="password" autoComplete="new-password" className="input" {...register("password", { required: "Choose a password", minLength: { value: 8, message: "Use at least 8 characters" } })} /></Field>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-main w-full">{isSubmitting ? "Creating your account" : "Create account"}</button>
      </form>
      <p className="mt-6 text-muted">Already have an account? <Link href="/login" className="link text-ink">Sign in</Link></p>
    </>
  );
}
