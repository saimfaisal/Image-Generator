"use client";

import { FileText, ImagePlus, Paperclip, X } from "lucide-react";
import { useRef, useState } from "react";

const ACCEPTED_FILES = "image/*,.pdf,.doc,.docx,.txt,.md,.csv,.json";
const MAX_FILES = 5;
const MAX_FILE_SIZE = 15 * 1024 * 1024;

export function AttachmentPicker({ files = [], onChange, disabled = false, showButton = true, compact = false, showFiles = true }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");

  function addFiles(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    setError("");
    const valid = selected.filter((file) => file.size <= MAX_FILE_SIZE);
    if (valid.length !== selected.length) setError("Each file must be smaller than 15 MB.");
    const merged = [...files, ...valid].filter((file, index, list) => list.findIndex((item) => item.name === file.name && item.size === file.size) === index).slice(0, MAX_FILES);
    if (files.length + valid.length > MAX_FILES) setError(`You can attach up to ${MAX_FILES} files.`);
    onChange(merged);
  }

  function removeFile(index) {
    onChange(files.filter((_, fileIndex) => fileIndex !== index));
    setError("");
  }

  return <div className="space-y-2">
    <input ref={inputRef} type="file" accept={ACCEPTED_FILES} multiple className="hidden" onChange={addFiles} disabled={disabled} />
    {showButton && <button type="button" onClick={() => inputRef.current?.click()} disabled={disabled || files.length >= MAX_FILES} className={compact ? "rounded-xl p-3 text-zinc-400 transition hover:bg-violet-500/10 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40" : "inline-flex items-center gap-1.5 rounded-lg border border-white/[.08] px-2.5 py-1.5 text-[11px] font-semibold text-zinc-400 transition hover:border-violet-400/40 hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-40"} aria-label="Attach image or document" title="Attach image or document">
      <Paperclip size={compact ? 18 : 13} />{!compact && "Attach image or document"}
    </button>}
    {showFiles && files.length > 0 && <div className="flex flex-wrap gap-2">
      {files.map((file, index) => <span key={`${file.name}-${file.size}-${index}`} className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-violet-400/20 bg-violet-500/[.08] px-2.5 py-1.5 text-[11px] text-violet-200">
        {file.type.startsWith("image/") ? <ImagePlus size={13} /> : <FileText size={13} />}
        <span className="max-w-48 truncate">{file.name}</span>
        <button type="button" onClick={() => removeFile(index)} className="rounded p-0.5 text-violet-300 hover:bg-white/10" aria-label={`Remove ${file.name}`}><X size={13} /></button>
      </span>)}
    </div>}
    {showFiles && error && <p role="alert" className="text-[11px] text-red-300">{error}</p>}
  </div>;
}
