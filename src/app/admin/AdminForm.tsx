"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormEvent, ReactNode } from "react";
import type { AdminResult } from "@/actions/admin";

export type AdminAction = (state: AdminResult, form: FormData) => Promise<AdminResult>;

export function AdminForm({ action, label, children, resetOnSuccess = false, danger = false, labelledBy }: {
  action: AdminAction;
  label: string;
  children?: ReactNode;
  resetOnSuccess?: boolean;
  danger?: boolean;
  labelledBy?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state?.ok) return;
    if (resetOnSuccess) form.current?.reset();
    else form.current?.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => { input.value = ""; });
  }, [resetOnSuccess, state]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    // Dispatch explicitly so a validation error leaves the user's draft in place.
    const fields = new FormData(event.currentTarget);
    startTransition(() => dispatch(fields));
  }

  const buttonColors = danger ? "bg-red-950 text-red-200 hover:bg-red-900" : "bg-white text-neutral-950 hover:bg-neutral-200";

  return (
    <form ref={form} action={dispatch} onSubmit={submit} aria-busy={pending} aria-labelledby={labelledBy}>
      <fieldset disabled={pending} className="min-w-0 space-y-4">
        {children}
        <button type="submit" className={`min-h-10 rounded-lg px-4 text-sm font-semibold disabled:opacity-60 ${buttonColors}`}>
          {pending ? "Please wait…" : label}
        </button>
      </fieldset>
      <p role="status" className={pending || !state ? "sr-only" : `mt-3 text-sm ${state.ok ? "text-emerald-300" : "text-red-300"}`}>
        {pending ? "Submitting…" : state?.message}
      </p>
    </form>
  );
}
