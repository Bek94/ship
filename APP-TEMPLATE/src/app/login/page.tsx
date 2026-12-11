import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm px-6 py-24">
      <h1 className="mb-8 text-center text-2xl font-bold">Sign in or create an account</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
