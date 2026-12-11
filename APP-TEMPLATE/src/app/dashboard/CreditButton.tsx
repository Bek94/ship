"use client";
import { useState, useTransition } from "react";
import { spendCredit } from "./actions";

export function CreditButton() {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <div>
      <button
        disabled={pending}
        onClick={() => startTransition(async () => setMessage((await spendCredit()).message))}
        className="rounded-md bg-brand px-4 py-2 font-medium text-white"
      >
        {pending ? "Working…" : "Run (1 credit)"}
      </button>
      {message && <p className="mt-2 text-sm text-muted">{message}</p>}
    </div>
  );
}
