"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/dashboard";
  const linkFailed = params.get("error") === "auth";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    const redirect = `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
    if (error) {
      setError(error.message);
      setStatus("error");
      return;
    }
    track("login_link_sent");
    setStatus("sent");
  }

  if (status === "sent") return <p className="text-center">Check your inbox for a sign-in link.</p>;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {linkFailed && (
        <p className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          That sign-in link didn&apos;t work. Links expire after an hour and must be opened in the same browser you
          requested them from. Send yourself a new one below.
        </p>
      )}
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 dark:border-gray-700"
      />
      <button disabled={status === "sending"} className="w-full rounded-md bg-brand px-4 py-2 font-medium text-white">
        {status === "sending" ? "Sending…" : "Email me a sign-in link"}
      </button>
      {status === "error" && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
