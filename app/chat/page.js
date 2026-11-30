"use client";

import { useEffect, useState } from "react";
import { MessageSquarePlus, PanelLeftClose, PanelLeftOpen, Sparkles, Trash2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ChatInput } from "@/components/studio/ChatInput";
import { ChatMessage } from "@/components/studio/ChatMessage";

export default function ChatPage() {
  const [conversations, setConversations] = useState([]); const [conversation, setConversation] = useState(null); const [input, setInput] = useState(""); const [loading, setLoading] = useState(false); const [error, setError] = useState(""); const [sidebar, setSidebar] = useState(true);
  useEffect(() => { if (window.matchMedia("(max-width: 1023px)").matches) setSidebar(false); fetch("/api/chat/conversations").then((response) => response.json()).then((data) => setConversations(data.conversations || [])).catch(() => setError("Unable to load conversations.")); }, []);
  async function newChat() { const response = await fetch("/api/chat/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) }); const data = await response.json(); if (!response.ok) { setError(data.error || "Unable to create a conversation."); return null; } setConversations((items) => [data.conversation, ...items]); const created = { ...data.conversation, messages: [] }; setConversation(created); setError(""); return created; }
  async function selectChat(id) { const response = await fetch(`/api/chat/conversations/${id}`); const data = await response.json(); if (response.ok) setConversation(data.conversation); else setError(data.error || "Unable to open conversation."); }
  async function deleteChat(id) {
    const chat = conversations.find((item) => item.id === id);
    if (!chat || !window.confirm(`Delete "${chat.title || "Untitled conversation"}"? This cannot be undone.`)) return;
    const response = await fetch(`/api/chat/conversations/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Unable to delete conversation."); return; }
    setConversations((items) => items.filter((item) => item.id !== id));
    setConversation((current) => current?.id === id ? null : current);
    setError("");
  }
  async function send(event) {
    event.preventDefault();
    if (!input.trim() || loading) return;
    const active = conversation || await newChat();
    if (!active) return;
    const content = input.trim();
    const assistantId = `stream-${Date.now()}`;
    setInput(""); setLoading(true); setError("");
    setConversation((current) => ({ ...current, messages: [...(current?.messages || []), { id: `local-${Date.now()}`, role: "USER", content }, { id: assistantId, role: "ASSISTANT", content: "", pending: true }] }));
    try {
      const response = await fetch(`/api/chat/conversations/${active.id}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content, stream: true }) });
      if (!response.ok) { const data = await response.json(); throw new Error(data.error || "Chat service is temporarily unavailable."); }
      if (!response.body) throw new Error("Chat service returned no response.");
      const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
        const events = buffer.split("\n\n"); buffer = events.pop() || "";
        for (const event of events) {
          const line = event.split("\n").find((item) => item.startsWith("data: "));
          if (!line) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") continue;
          const data = JSON.parse(payload);
          if (data.error) throw new Error(data.error);
          setConversation((current) => ({ ...current, messages: (current.messages || []).map((item) => item.id === assistantId ? { ...item, content: item.content + (data.text || "") } : item) }));
        }
        if (done) break;
      }
      setConversation((current) => ({ ...current, messages: (current.messages || []).map((item) => item.id === assistantId ? { ...item, pending: false } : item) }));
      setConversations((items) => items.map((item) => item.id === active.id ? { ...item, _count: { messages: (item._count?.messages || 0) + 2 } } : item));
    } catch (requestError) {
      setError(requestError.message);
      setInput(content);
      setConversation((current) => ({ ...current, messages: (current?.messages || []).filter((item) => item.id !== assistantId && !item.id.startsWith("local-")) }));
    } finally { setLoading(false); }
  }
  return <DashboardLayout title="AI Chat"><div className="relative flex h-[calc(100vh-7.5rem)] min-h-0 overflow-hidden rounded-3xl border border-white/[.08] bg-[#101014] sm:h-[calc(100vh-9rem)]"><aside className={`absolute inset-y-0 left-0 z-20 flex min-h-0 w-72 shrink-0 flex-col overflow-hidden border-r border-white/[.07] bg-[#101014] transition-transform lg:static lg:z-auto lg:translate-x-0 lg:transition-[width] ${sidebar ? "translate-x-0 lg:w-72" : "-translate-x-full lg:w-0"}`}><div className="flex min-w-72 shrink-0 items-center justify-between p-4"><p className="text-sm font-semibold">Conversations</p><button onClick={newChat} className="rounded-lg p-2 text-violet-300 hover:bg-violet-500/10" aria-label="New chat"><MessageSquarePlus size={17} /></button></div><div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">{conversations.map((item) => <div key={item.id} className={`group flex items-center gap-1 rounded-xl ${conversation?.id === item.id ? "bg-violet-500/15 text-violet-200" : "text-zinc-500 hover:bg-white/[.04]"}`}><button onClick={() => selectChat(item.id)} className="min-w-0 flex-1 p-3 text-left text-xs"><span className="block truncate">{item.title || "Untitled conversation"}</span><span className="mt-1 block text-[10px] text-zinc-600">{item._count?.messages || 0} messages</span></button><button onClick={() => deleteChat(item.id)} className="mr-2 rounded-lg p-2 text-zinc-600 opacity-0 transition hover:bg-red-500/10 hover:text-red-300 group-hover:opacity-100 focus:opacity-100" aria-label={`Delete ${item.title || "conversation"}`}><Trash2 size={15} /></button></div>)}{!conversations.length && <p className="p-3 text-xs leading-5 text-zinc-600">Your conversations will appear here.</p>}</div></aside>{sidebar && <button className="absolute inset-0 z-10 bg-black/40 lg:hidden" onClick={() => setSidebar(false)} aria-label="Close conversations" />}<section className="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col"><div className="flex shrink-0 items-center justify-between border-b border-white/[.07] px-5 py-4"><div className="flex items-center gap-3"><button onClick={() => setSidebar(!sidebar)} className="rounded-lg p-2 text-zinc-500 hover:bg-white/[.05]" aria-label="Toggle conversations"><>{sidebar ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}</></button><div><p className="text-sm font-semibold">{conversation?.title || "New creative session"}</p><p className="text-[10px] text-zinc-600">Groq · server-side chat</p></div></div><button onClick={newChat} className="rounded-xl border border-white/[.08] px-3 py-2 text-xs text-zinc-400 hover:border-violet-400/40 hover:text-white">New chat</button></div><div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">{!conversation?.messages?.length ? <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300"><Sparkles size={24} /></div><h1 className="display-font mt-6 text-2xl font-semibold">Ideas in. Momentum out.</h1><p className="mt-3 text-sm leading-6 text-zinc-500">Start a conversation about a concept, campaign, prompt, or creative direction. Groq responses are streamed securely from the server.</p><div className="mt-7 grid w-full gap-2 text-left sm:grid-cols-2">{["Turn this idea into a visual brief", "Write a cinematic image prompt", "Plan a short product video", "Give me three creative directions"].map((prompt) => <button key={prompt} onClick={() => setInput(prompt)} className="rounded-xl border border-white/[.08] p-3 text-xs text-zinc-400 transition hover:border-violet-400/40 hover:text-zinc-200">{prompt}</button>)}</div></div> : <div className="mx-auto max-w-3xl space-y-5">{conversation.messages.map((message) => <ChatMessage key={message.id} role={message.role} content={message.content} pending={message.pending} />)}</div>}</div>{error && <p role="alert" className="mx-5 mb-3 shrink-0 rounded-xl border border-amber-400/20 bg-amber-400/10 p-3 text-xs text-amber-200">{error}</p>}<div className="shrink-0 p-4 sm:p-5"><ChatInput value={input} onChange={setInput} onSubmit={send} disabled={loading} /><p className="mt-2 text-center text-[10px] text-zinc-700">Responses are generated by the configured server-side Groq model.</p></div></section></div></DashboardLayout>;
}
