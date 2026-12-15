"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { unlockVault } from "@/actions/vault";

const buttonClass = "min-h-11 rounded-lg border border-white/15 px-4 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function UnlockForm({ close }: { close: () => void }) {
  const [state, action, pending] = useActionState(unlockVault, null);
  const hintId = useId();
  const pinInput = useRef<HTMLInputElement>(null);
  const unlockedHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state && "goals" in state) unlockedHeading.current?.focus();
    else pinInput.current?.focus();
  }, [state]);

  if (state && "goals" in state) {
    return (
      <div className="space-y-4">
        <h3 ref={unlockedHeading} tabIndex={-1} className="text-lg font-semibold">Roadmap unlocked</h3>
        {state.goals.length > 0 ? (
          <ol className="space-y-3 pl-5 text-sm leading-relaxed text-neutral-200 marker:text-neutral-500">
            {state.goals.map((goal, index) => (
              <li key={index} className="list-decimal break-words pl-2">{goal}</li>
            ))}
          </ol>
        ) : <p className="text-sm text-neutral-400">No future goals have been added yet.</p>}
        <button type="button" onClick={close} className={buttonClass}>Lock roadmap</button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3" aria-busy={pending}>
      <label className="grid max-w-xs gap-1.5 text-sm text-neutral-200">
        Roadmap PIN
        <input
          ref={pinInput}
          type="password"
          name="pin"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]{4,12}"
          maxLength={12}
          aria-describedby={hintId}
          className="min-h-11 rounded-lg border border-neutral-700 bg-neutral-950 px-3 text-base text-white"
          required
        />
      </label>
      <p id={hintId} className="text-xs text-neutral-400">Use 4 to 12 digits.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className={`${buttonClass} bg-white text-neutral-950 hover:bg-neutral-200 disabled:opacity-60`}>
          {pending ? "Unlocking…" : "Unlock"}
        </button>
        <button type="button" onClick={close} className={buttonClass}>Cancel</button>
      </div>
      <p role="status" className={state?.error ? "text-sm text-red-300" : "sr-only"}>
        {pending ? "Checking PIN…" : state?.error}
      </p>
    </form>
  );
}

export default function FutureVault({ heading, intro, button }: { heading: string; intro: string; button: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (!open && restoreFocus.current) {
      trigger.current?.focus();
      restoreFocus.current = false;
    }
  }, [open]);

  function close() {
    restoreFocus.current = true;
    setOpen(false);
  }

  return (
    <section id="Roadmap" aria-labelledby="vault-heading" className="px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-white/10 bg-neutral-900 p-6 sm:p-9">
        <h2 id="vault-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">{heading}</h2>
        {open ? <UnlockForm close={close} /> : (
          <>
            {intro && <p className="text-sm text-neutral-400">{intro}</p>}
            <div aria-hidden="true" className="space-y-3 rounded-xl border border-white/5 bg-neutral-950/50 px-5 py-4">
              <div className="h-2 max-w-60 rounded-full bg-white/20 blur-[3px]" />
              <div className="h-2 max-w-44 rounded-full bg-white/15 blur-[3px]" />
              <div className="h-2 max-w-52 rounded-full bg-white/10 blur-[3px]" />
            </div>
            <button ref={trigger} type="button" onClick={() => setOpen(true)} className={buttonClass}>
              {button}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
