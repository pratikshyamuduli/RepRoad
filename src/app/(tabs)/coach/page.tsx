"use client";
// The coach chat. Messages are kept on this phone. If our server can't be reached, the
// phone answers with the same safety rules and built-in tips.
import { ArrowUp, Phone } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Choice } from "@/components/choice";
import { builtInAnswer, type ChatMessage, type CoachAnswer } from "@/lib/coach";
import { getDevice, updateDevice, useDevice } from "@/lib/device";
import { CHAT_KEPT, CHAT_SENT, MESSAGE_LENGTH } from "@/lib/rules";

const IDEAS = [
  "I have 5 minutes and no equipment",
  "How do I start again after a long break?",
  "I feel stiff from sitting all day",
  "I don't feel like it today",
];

const add = (message: ChatMessage) => updateDevice((d) => ({ ...d, chat: [...d.chat, message].slice(-CHAT_KEPT) }));

async function getAnswer(chat: ChatMessage[]): Promise<CoachAnswer> {
  const messages = chat.slice(-CHAT_SENT).map(({ from, text }) => ({ from, text }));
  try {
    const response = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    if (response.ok) return await response.json();
  } catch {
    // Offline: use the answer below.
  }
  return builtInAnswer(messages);
}

export default function CoachPage() {
  const router = useRouter();
  const chat = useDevice()?.chat;
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const length = chat?.length ?? 0;

  useEffect(() => {
    if (length) end.current?.scrollIntoView({ block: "end" });
  }, [length, thinking]);

  async function ask(question: string) {
    const message = question.trim();
    if (!message || thinking) return;
    add({ from: "you", text: message });
    setText("");
    setThinking(true);
    const { support, ...answer } = await getAnswer(getDevice().chat);
    add({ from: "coach", ...answer });
    setThinking(false);
    if (support) router.push("/support");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    ask(text);
  }

  return (
    <main className="screen-in flex h-full flex-col px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      <div className="flex min-h-11 items-center justify-between">
        <h1 className="text-3xl font-extrabold tracking-tight">Coach</h1>
        {length > 0 && (
          <button type="button" disabled={thinking} onClick={() => updateDevice((d) => ({ ...d, chat: [] }))} className="min-h-11 text-sm font-semibold text-soft underline underline-offset-4">
            Clear chat
          </button>
        )}
      </div>

      <div className="-mx-5 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4" aria-live="polite">
        {chat && length === 0 && (
          <div className="flex flex-col gap-5">
            <p className="text-lg text-soft">Ask me anything about getting moving. Little time and no gym is a fine place to start.</p>
            <div className="flex flex-col gap-2">
              {IDEAS.map((idea) => (
                <Choice key={idea} selected={false} onClick={() => ask(idea)} className="min-h-13 px-4 text-left text-text">
                  {idea}
                </Choice>
              ))}
            </div>
            <p className="text-sm text-soft">
              Answers are written by AI and can be wrong. I&apos;m not a doctor. Your messages go to Google Gemini, so leave out private health details. Your app answers are never sent.
            </p>
          </div>
        )}
        <ol className="flex flex-col gap-3">
          {chat?.map((message, i) => <Bubble key={i} message={message} />)}
          {thinking && <li className="text-soft">Thinking</li>}
        </ol>
        <div ref={end} />
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 pt-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MESSAGE_LENGTH}
          aria-label="Your message"
          placeholder="Write to your coach"
          autoComplete="off"
          enterKeyHint="send"
          className="field"
        />
        <button type="submit" disabled={thinking || !text.trim()} aria-label="Send" className="grid size-13 shrink-0 place-items-center rounded-[14px] bg-accent text-on-accent disabled:opacity-50">
          <ArrowUp size={22} />
        </button>
      </form>
    </main>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  if (message.from === "you") {
    return <li className="max-w-[85%] self-end rounded-[20px] rounded-br-md bg-accent-soft px-4 py-3 break-words whitespace-pre-line">{message.text}</li>;
  }
  return (
    <li className="card max-w-[88%] rounded-[20px] rounded-bl-md px-4 py-3 break-words">
      {message.source === "tip" && <p className="mb-1 text-xs font-bold text-soft">Offline tip</p>}
      <p className="whitespace-pre-line">{message.text}</p>
      {message.urgent && (
        <a href="tel:112" className="mt-3 flex min-h-13 items-center justify-center gap-2 rounded-[14px] bg-accent font-bold text-on-accent">
          <Phone size={18} /> Call 112
        </a>
      )}
      {message.source === "safety" && message.text.includes("14416") && (
        <Link href="/support" className="mt-3 grid min-h-13 place-items-center rounded-[14px] bg-accent font-bold text-on-accent">
          Talk to someone now
        </Link>
      )}
    </li>
  );
}
