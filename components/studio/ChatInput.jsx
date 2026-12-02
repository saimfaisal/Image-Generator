"use client";

import { VoicePromptInput } from "@/components/studio/VoicePromptInput";

export function ChatInput({ value, onChange, onSubmit, disabled }) {
  return <VoicePromptInput value={value} onChange={onChange} onSubmit={onSubmit} disabled={disabled} />;
}
