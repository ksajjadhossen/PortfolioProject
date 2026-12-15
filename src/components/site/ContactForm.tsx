"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitInquiry } from "@/actions/contact";
import type { SiteSettings } from "@/lib/site-settings";

export function ContactForm({ content }: { content: SiteSettings["contact"] }) {
  const [result, dispatch, pending] = useActionState(submitInquiry, null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (result?.ok) form.current?.reset();
  }, [result]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const fields = new FormData(event.currentTarget);
    startTransition(() => dispatch(fields));
  }

  return (
    <form ref={form} action={dispatch} onSubmit={submit} aria-labelledby="inquiry-heading" className="site-contact-form">
      <h3 id="inquiry-heading">{content.formHeading}</h3>
      <fieldset disabled={pending}>
        <legend className="sr-only">Contact information and message</legend>
        <div className="site-contact-fields">
          <div><label htmlFor="inquiry-name">Name</label><input id="inquiry-name" name="name" autoComplete="name" maxLength={100} required /></div>
          <div><label htmlFor="inquiry-email">Email</label><input id="inquiry-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
          <div className="site-field-wide"><label htmlFor="inquiry-subject">Subject</label><input id="inquiry-subject" name="subject" maxLength={140} required /></div>
          <div className="site-field-wide"><label htmlFor="inquiry-message">Message</label><textarea id="inquiry-message" name="message" rows={4} maxLength={3000} required /></div>
          <div className="site-inquiry-trap" aria-hidden="true"><label htmlFor="inquiry-website">Leave this blank</label><input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        </div>
        <button type="submit" className="site-button site-button-primary">{pending ? "Sending…" : content.submitLabel} <ArrowUpRight size={18} aria-hidden="true" /></button>
      </fieldset>
      <p role="status" className={pending || !result ? "sr-only" : result.ok ? "site-form-success" : "site-form-error"}>
        {pending ? "Sending message…" : result?.ok ? content.confirmation : result?.message}
      </p>
    </form>
  );
}
