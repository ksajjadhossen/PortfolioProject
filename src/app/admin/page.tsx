import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { signIn, signOut } from "@/actions/admin";
import { getAdminSecret, hasAdminSession } from "@/lib/admin-session";
import { readInquiries } from "@/lib/inquiries";
import { getPublicPortfolio } from "@/lib/portfolio";
import { readPortfolio } from "@/lib/portfolio-store";
import type { SecretVault } from "@/lib/portfolio-store";
import { decryptGoals, hasVaultKey } from "@/lib/vault";
import { AdminForm } from "./AdminForm";
import { JourneyEditor, ProfileEditor, ProjectsEditor, VaultEditor } from "./ContentEditors";
import { Field } from "./EditFields";
import { InquiryInbox } from "./InquiryInbox";
import { HomeDisplayEditor, NotesEditor, PortraitEditor, ServicesEditor, SiteSettingsEditor } from "./SiteEditors";

export const metadata: Metadata = {
  title: "Portfolio Admin",
  robots: { index: false, follow: false },
};

async function getVaultEditorData(vault: SecretVault | null) {
  if (!hasVaultKey()) {
    return { goals: [], error: "Set VAULT_ENCRYPTION_KEY to edit future goals." };
  }

  try {
    return { goals: await decryptGoals(vault?.goals ?? []) };
  } catch {
    return { goals: [], error: "Future goals could not be read. Check the vault encryption key." };
  }
}

export default async function AdminPage() {
  await connection();
  const configured = Boolean(getAdminSecret());
  const authorized = await hasAdminSession();

  if (!configured || !authorized) {
    return (
      <main className="mx-auto grid w-full max-w-md flex-1 content-center px-5 py-16">
        <Link href="/" className="mb-5 w-fit text-sm text-neutral-300 underline underline-offset-4">Back to portfolio</Link>
        <div className="space-y-6 rounded-2xl border border-white/10 bg-neutral-900 p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio admin</h1>
          {configured ? (
            <AdminForm action={signIn} label="Sign in">
              <Field label="Admin password" name="password" type="password" autoComplete="current-password" maxLength={1024} required />
            </AdminForm>
          ) : <p className="text-sm text-neutral-300">Admin setup is incomplete.</p>}
        </div>
      </main>
    );
  }

  const [stored, inquiries] = await Promise.all([readPortfolio().catch(() => null), readInquiries().catch(() => null)]);
  const content = stored && getPublicPortfolio(stored);
  const vault = stored && await getVaultEditorData(stored.secretVault);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-5 py-10 sm:px-8 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Portfolio admin</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link href="/" className="text-neutral-300 underline underline-offset-4 hover:text-white">View portfolio</Link>
          <form action={signOut}>
            <button type="submit" className="min-h-10 rounded-lg border border-white/15 px-3 hover:bg-white/10">Sign out</button>
          </form>
        </div>
      </header>

      {content && vault ? (
        <>
          <nav aria-label="Admin sections" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-neutral-300">
            <a href="#portrait" className="hover:text-white">Portfolio photo</a>
            <a href="#website" className="hover:text-white">Website settings</a>
            <a href="#home-layout" className="hover:text-white">Homepage layout</a>
            <a href="#journey" className="hover:text-white">About page content</a>
            <a href="#projects" className="hover:text-white">Projects</a>
            <a href="#profile" className="hover:text-white">Profile</a>
            <a href="#services-editor" className="hover:text-white">Services</a>
            <a href="#notes-editor" className="hover:text-white">Notes</a>
            <a href="#vault" className="hover:text-white">Future goals vault</a>
            <a href="#inquiries" className="hover:text-white">Contact inbox</a>
          </nav>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <PortraitEditor portrait={content.site.identity.portrait} />
            <SiteSettingsEditor site={content.site} />
            <HomeDisplayEditor order={content.homeOrder.filter((section) => section !== "journey")} highlights={content.highlights} />
            <ProfileEditor profile={content.profile} />
            <JourneyEditor entries={content.journey} />
            <ProjectsEditor projects={content.projects} />
            <ServicesEditor services={content.services} />
            <NotesEditor notes={content.notes} />
            <VaultEditor {...vault} />
          </div>
        </>
      ) : <p className="rounded-lg border border-amber-300/20 bg-amber-300/5 p-4 text-sm text-amber-200">Portfolio content could not be loaded. Check data/portfolio.json.</p>}
      <InquiryInbox inquiries={inquiries} />
    </main>
  );
}
