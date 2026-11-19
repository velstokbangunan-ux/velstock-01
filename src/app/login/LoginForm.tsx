"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

const input =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-soft";

export default function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);
  const error = state?.error ?? initialError;

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-xs font-semibold text-muted">Username</label>
        <input id="username" name="username" autoComplete="username" placeholder="Masukkan username" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-muted">Password</label>
        <div className="relative">
          <input
            id="password" name="password" type={show ? "text" : "password"}
            autoComplete="current-password" placeholder="Masukkan password" className={input}
          />
          <button
            type="button" onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-xs font-semibold text-muted"
          >
            {show ? "Sembunyi" : "Lihat"}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-sm font-medium text-bad">{error}</p>
      )}
      <button
        type="submit" disabled={pending}
        className="w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Login"}
      </button>
    </form>
  );
}
