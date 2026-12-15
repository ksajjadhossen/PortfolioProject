"use server";

import { FormError, readText } from "@/lib/form-validation";
import { saveInquiry } from "@/lib/inquiries";

export type ContactResult = { ok: boolean; message: string } | null;

export async function submitInquiry(_previous: ContactResult, form: FormData): Promise<ContactResult> {
  try {
    if (form.get("website")) return { ok: false, message: "Please use the email link to get in touch." };

    const name = readText(form, "name", "Name", 100, true);
    const email = readText(form, "email", "Email", 254, true);
    const subject = readText(form, "subject", "Subject", 140, true);
    const message = readText(form, "message", "Message", 3000, true);
    if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
      return { ok: false, message: "Enter a valid email address." };
    }

    const saved = await saveInquiry({ name, email, subject, message });
    return saved
      ? { ok: true, message: "Thanks, your message was received." }
      : { ok: false, message: "The inbox is busy. Try again shortly or use the email link." };
  } catch (error) {
    return { ok: false, message: error instanceof FormError ? error.message : "The message could not be saved. Try again or use the email link." };
  }
}
