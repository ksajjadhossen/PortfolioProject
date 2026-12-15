import type { Inquiry } from "@/lib/inquiries";
import { Panel } from "./ContentEditors";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

export function InquiryInbox({ inquiries }: { inquiries: Inquiry[] | null }) {
  return (
    <Panel id="inquiries" title="Contact inbox">
      {inquiries === null ? <p className="text-sm text-amber-200">The contact inbox could not be loaded.</p> : (
        inquiries.length ? (
          <ul className="space-y-3">
            {inquiries.map((item) => (
              <li key={item.id}>
                <details className="rounded-lg border border-white/10 bg-neutral-950/40 p-4">
                  <summary className="cursor-pointer break-words text-sm font-semibold">
                    {item.subject}
                    <span className="mt-1 block pl-4 text-xs font-normal text-neutral-400">
                      {item.name} · <time dateTime={item.receivedAt}>{dateFormat.format(new Date(item.receivedAt))}</time>
                    </span>
                  </summary>
                  <p className="my-4 whitespace-pre-wrap break-words text-sm text-neutral-200">{item.message}</p>
                  <a className="break-all text-sm underline underline-offset-4" href={`mailto:${encodeURIComponent(item.email).replace("%40", "@")}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}>
                    Reply to {item.email}
                  </a>
                </details>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-neutral-400">No messages yet.</p>
      )}
    </Panel>
  );
}
