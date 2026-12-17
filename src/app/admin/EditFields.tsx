"use client";

import { useId, type ComponentPropsWithoutRef } from "react";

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
  const uploadHelp = useId();
  return (
    <div className="space-y-2">
      <Field key={value} label={`${label} path or URL`} name={name} defaultValue={value} maxLength={2048} />
      <Field label={`Upload ${label.toLowerCase()}`} name={`${name}Upload`} type="file" accept="image/png,image/jpeg,image/webp" aria-describedby={uploadHelp} />
      <p id={uploadHelp} className="text-xs text-neutral-400">PNG, JPEG, or WebP up to 2 MB.</p>
    </div>
  );
}
