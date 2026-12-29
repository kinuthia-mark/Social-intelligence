"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Field } from "@/components/ui/misc";
import { useUI } from "@/lib/store";

interface Form { email: string; password: string }

export default function LoginPage() {
  const router = useRouter();
  const landingScreen = useUI((s) => s.landingScreen);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<Form>({ defaultValues: { email: "ochiengs@vela.co", password: "" } });
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(data: Form) {
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      router.push(landingScreen);
      return;
    }
    const body = await res.json().catch(() => ({}));
    setError(body.detail ?? "Invalid email or password.");
  }

  return (
    <>
      <h1>Sign in</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
        <Field label="Email"><input type="email" autoComplete="email" className="input" {...register("email", { required: true })} /></Field>
        <Field label="Password"><input type="password" autoComplete="current-password" className="input" {...register("password", { required: true })} /></Field>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-main w-full">{isSubmitting ? "Signing in" : "Sign in"}</button>
      </form>
      <p className="mt-6 text-muted">No account yet? <Link href="/register" className="link text-ink">Create one</Link></p>
    </>
  );
}
