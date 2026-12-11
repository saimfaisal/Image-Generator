"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, Mic, Pause, Play, Square, Trash2, Volume2 } from "lucide-react";
import { AttachmentPicker } from "@/components/studio/AttachmentPicker";

const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4", "audio/wav"];
const MAX_PROMPT_LENGTH = 12000;

function formatDuration(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function VoicePromptInput({ value, onChange, onSubmit, disabled = false, placeholder = "Ask HUNTER STDIO anything…", maxLength = MAX_PROMPT_LENGTH, showSubmit = true, inputId, attachments = [], onAttachmentsChange, showAttachmentFiles = true }) {
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);
  const promptInputRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [error, setError] = useState("");
  const [transcribing, setTranscribing] = useState(false);

  function releaseStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function clearTimer() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  }

  function discardRecording() {
    clearTimer();
    releaseStream();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
    setAudioFile(null);
    setSeconds(0);
    setStatus("idle");
    setError("");
  }

  useEffect(() => () => {
    clearTimer();
    releaseStream();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  async function startRecording() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      streamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      recorder.onerror = () => { setError("Recording failed. Please try again."); discardRecording(); };
      recorder.onstop = () => {
        clearTimer();
        releaseStream();
        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        if (!blob.size) { setError("The recording was empty. Please record again."); setStatus("idle"); return; }
        const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
        setAudioFile(new File([blob], `hunter-stdio-recording.${extension}`, { type }));
        setAudioUrl(URL.createObjectURL(blob));
        setStatus("preview");
      };
      recorder.start();
      setSeconds(0);
      setStatus("recording");
      timerRef.current = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    } catch (requestError) {
      releaseStream();
      setError(requestError?.name === "NotAllowedError" ? "Microphone permission was denied. Allow microphone access and try again." : "Unable to access the microphone.");
      setStatus("idle");
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }

  function togglePause() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    if (recorder.state === "recording") { recorder.pause(); clearTimer(); setStatus("paused"); }
    else if (recorder.state === "paused") { recorder.resume(); setStatus("recording"); timerRef.current = window.setInterval(() => setSeconds((current) => current + 1), 1000); }
  }

  async function transcribe() {
    if (!audioFile) return;
    setTranscribing(true); setError("");
    try {
      const formData = new FormData();
      formData.append("audio", audioFile);
      const response = await fetch("/api/voice/transcribe", { method: "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to transcribe the recording.");
      const transcript = data.text?.trim();
      if (!transcript) throw new Error("No speech was detected. Please record a clearer message.");
      const combined = value.trim() ? `${value.trim()}\n\n${transcript}` : transcript;
      onChange(combined.slice(0, maxLength));
      setStatus("transcribed");
    } catch (requestError) {
      setError(requestError.message || "Unable to transcribe the recording.");
    } finally { setTranscribing(false); }
  }

  const canSubmit = value.trim() && !disabled && !transcribing && status !== "recording" && status !== "paused";
  const PromptSurface = showSubmit ? "form" : "div";
  useEffect(() => {
    const input = promptInputRef.current;
    if (!input) return;
    input.style.height = "auto";
    input.style.height = `${input.scrollHeight}px`;
  }, [value]);

  return <div className="space-y-2">
    <PromptSurface onSubmit={showSubmit ? onSubmit : undefined} className="flex min-w-0 items-end gap-2 rounded-2xl border border-white/[.09] bg-[#18181f] p-2 shadow-2xl shadow-black/20">
      <button type="button" onClick={status === "idle" ? startRecording : discardRecording} disabled={disabled || transcribing} className={`rounded-xl p-3 transition ${status === "idle" ? "text-violet-300 hover:bg-violet-500/10" : "text-red-300 hover:bg-red-500/10"}`} aria-label={status === "idle" ? "Record voice prompt" : "Delete recording"}>{status === "idle" ? <Mic size={18} /> : <Trash2 size={18} />}</button>
      {onAttachmentsChange && <AttachmentPicker files={attachments} onChange={onAttachmentsChange} disabled={disabled || transcribing} compact showFiles={false} />}
      <textarea ref={promptInputRef} id={inputId} value={value} onChange={(event) => onChange(event.target.value)} rows={1} maxLength={maxLength} placeholder={placeholder} className="min-h-11 min-w-0 flex-1 resize-none overflow-hidden bg-transparent px-2 py-3 text-sm leading-6 outline-none placeholder:text-zinc-600" disabled={disabled} aria-label="Prompt text" />
      {showSubmit && <button type="submit" disabled={!canSubmit} className="rounded-xl bg-violet-500 p-3 text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message"><ArrowUp size={18} /></button>}
    </PromptSurface>
    {onAttachmentsChange && showAttachmentFiles && <AttachmentPicker files={attachments} onChange={onAttachmentsChange} disabled={disabled || transcribing} showButton={false} />}
    {status !== "idle" && <div className="rounded-xl border border-violet-400/20 bg-violet-400/[.06] p-3" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2 text-xs break-words">
        {(status === "recording" || status === "paused") && <><span className={`flex items-center gap-2 font-medium ${status === "recording" ? "text-red-300" : "text-amber-200"}`}><span className={`h-2 w-2 rounded-full ${status === "recording" ? "animate-pulse bg-red-400" : "bg-amber-300"}`} />{status === "recording" ? "Recording" : "Paused"}</span><span className="font-mono text-zinc-400">{formatDuration(seconds)}</span><div className="ml-auto flex items-center gap-1">{[1, 2, 3, 2, 4, 3, 1].map((height, index) => <span key={index} className={`w-1 rounded-full bg-violet-300/70 ${status === "recording" ? "animate-pulse" : ""}`} style={{ height: `${height * 4}px`, animationDelay: `${index * 80}ms` }} />)}</div><button type="button" onClick={togglePause} className="rounded-lg p-2 text-zinc-300 hover:bg-white/10" aria-label={status === "recording" ? "Pause recording" : "Resume recording"}>{status === "recording" ? <Pause size={15} /> : <Play size={15} />}</button><button type="button" onClick={stopRecording} className="rounded-lg p-2 text-red-300 hover:bg-red-500/10" aria-label="Stop recording"><Square size={15} /></button></>}
        {status === "preview" && <><Volume2 size={15} className="text-violet-300" /><span className="text-zinc-300">Recording ready · {formatDuration(seconds)}</span><audio className="h-8 min-w-0 flex-1" src={audioUrl} controls /></>}
        {status === "transcribed" && <><span className="text-emerald-300">Voice transcribed and added to your prompt.</span><button type="button" onClick={discardRecording} className="ml-auto rounded-lg p-2 text-zinc-400 hover:bg-white/10" aria-label="Delete recording"><Trash2 size={15} /></button></>}
      </div>
      {status === "preview" && <div className="mt-2 flex gap-2"><button type="button" onClick={transcribe} disabled={transcribing} className="inline-flex items-center gap-2 rounded-lg bg-violet-500 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-50">{transcribing && <LoaderCircle size={14} className="animate-spin" />} {transcribing ? "Transcribing…" : "Transcribe voice"}</button><button type="button" onClick={discardRecording} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 hover:text-white">Delete</button></div>}
    </div>}
    {error && <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/10 p-2.5 text-xs text-red-200">{error}</p>}
  </div>;
}
