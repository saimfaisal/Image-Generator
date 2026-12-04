"use client";

import { VoicePromptInput } from "@/components/studio/VoicePromptInput";
import { AttachmentPicker } from "@/components/studio/AttachmentPicker";

export function ChatInput({ value, onChange, onSubmit, disabled, attachments, onAttachmentsChange }) {
  return <div className="space-y-2"><VoicePromptInput value={value} onChange={onChange} onSubmit={onSubmit} disabled={disabled} attachments={attachments} onAttachmentsChange={onAttachmentsChange} showAttachmentFiles={false} /><AttachmentPicker files={attachments} onChange={onAttachmentsChange} disabled={disabled} showButton={false} /></div>;
}
