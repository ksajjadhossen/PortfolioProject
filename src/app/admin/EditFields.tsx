"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { MediaImage } from "@/components/site/MediaImage";

const inputClass = "w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-base text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const fieldClass = "grid gap-1.5 text-sm font-medium text-neutral-200";

export function Field({ label, id: suppliedId, ...props }: ComponentPropsWithoutRef<"input"> & { label: string }) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  return <div className={fieldClass}><label htmlFor={id}>{label}</label><input id={id} className={inputClass} {...props} /></div>;
}

export function Area({ label, id: suppliedId, ...props }: ComponentPropsWithoutRef<"textarea"> & { label: string }) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  return <div className={fieldClass}><label htmlFor={id}>{label}</label><textarea id={id} className={`${inputClass} resize-y`} {...props} /></div>;
}

export function SelectField({ label, options, id: suppliedId, ...props }: ComponentPropsWithoutRef<"select"> & { label: string; options: readonly string[] }) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  return (
    <div className={fieldClass}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={inputClass} {...props}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select>
    </div>
  );
}

export function ImageField({ label, name, value }: { label: string; name: string; value: string }) {
  return <ImageFieldInput key={value} label={label} name={name} value={value} />;
}

function previewableImage(value: string) {
  if (/^\/(?!\/)[^\s\\]*$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {
    return "";
  }
  return "";
}

function ImageFieldInput({ label, name, value }: { label: string; name: string; value: string }) {
  const uploadHelp = useId();
  const field = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(value);
  const [file, setFile] = useState<File>();
  const [objectUrl, setObjectUrl] = useState("");
  const [failedSrc, setFailedSrc] = useState("");
  const preview = objectUrl || previewableImage(draft);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const form = field.current?.closest("form");
    function resetPreview() {
      setDraft(value);
      setFile(undefined);
      setObjectUrl("");
      setFailedSrc("");
    }
    form?.addEventListener("reset", resetPreview);
    return () => form?.removeEventListener("reset", resetPreview);
  }, [value]);

  return (
    <div ref={field} className="space-y-2">
      <Field label={`${label} path or URL`} name={name} defaultValue={value} maxLength={2048} onBlur={(event) => {
        setDraft(event.currentTarget.value.trim());
        setFailedSrc("");
      }} />
      <Field label={`Upload ${label.toLowerCase()}`} name={`${name}Upload`} type="file" accept="image/png,image/jpeg,image/webp" aria-describedby={uploadHelp} onChange={(event) => {
        const selected = event.currentTarget.files?.[0];
        setObjectUrl("");
        setFailedSrc("");
        setFile(selected && selected.size <= 2_000_000 && /^(image\/(png|jpeg|webp))?$/.test(selected.type) ? selected : undefined);
      }} />
      <p id={uploadHelp} className="text-xs text-neutral-400">PNG, JPEG, or WebP up to 2 MB.</p>
      {preview && (failedSrc === preview
        ? <p className="text-xs text-amber-200">Image preview unavailable.</p>
        : <div className="relative aspect-video w-44 max-w-full rounded-lg border border-white/15 bg-neutral-950">
            <MediaImage src={preview} alt={`${label} preview`} fill sizes="176px" unoptimized className="object-contain" onError={() => setFailedSrc(preview)} />
          </div>)}
    </div>
  );
}
