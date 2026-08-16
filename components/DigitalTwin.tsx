"use client";

import {
  Bot,
  ChevronDown,
  LoaderCircle,
  MessageCircle,
  Send,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const starterQuestions = [
  "What are your strongest Odoo skills?",
  "Tell me about your career journey",
  "Would you fit my Python project?",
];

const welcome: Message = {
  role: "assistant",
  content:
    "Hi — I’m Zubair’s Digital Twin. Ask me about his experience, technical strengths, career journey, or fit for your next project.",
};

export default function DigitalTwin() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 250);
    }
  }, [isOpen]);

  async function ask(question: string) {
    const content = question.trim();
    if (!content || isLoading) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.filter((message) => message !== welcome),
        }),
      });
      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok || !data.message) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.message! },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "I couldn’t answer that right now.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(input);
    }
  }

  return (
    <div className={`twin ${isOpen ? "twin--open" : ""}`}>
      <button
        className="twin__launcher"
        onClick={() => setIsOpen(true)}
        aria-label="Chat with Zubair's Digital Twin"
        aria-expanded={isOpen}
      >
        <span className="twin__launcher-pulse" />
        <span className="twin__launcher-icon"><MessageCircle size={21} /></span>
        <span className="twin__launcher-copy">
          <small>AI DIGITAL TWIN</small>
          <strong>Ask about my career</strong>
        </span>
        <Sparkles className="twin__spark" size={16} />
      </button>

      <section className="twin__panel" aria-label="Career Digital Twin chat">
        <header className="twin__header">
          <div className="twin__identity">
            <span className="twin__avatar"><Bot size={21} /></span>
            <div>
              <strong>Zubair // Digital Twin</strong>
              <span><i /> AI career assistant</span>
            </div>
          </div>
          <div className="twin__header-actions">
            <button onClick={() => setIsOpen(false)} aria-label="Minimize chat">
              <ChevronDown size={19} />
            </button>
            <button
              onClick={() => {
                setMessages([welcome]);
                setError("");
                setIsOpen(false);
              }}
              aria-label="Close and reset chat"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="twin__messages" aria-live="polite">
          {messages.map((message, index) => (
            <div className={`twin__message twin__message--${message.role}`} key={`${message.role}-${index}`}>
              <span className="twin__message-icon">
                {message.role === "assistant" ? <Bot size={14} /> : <UserRound size={14} />}
              </span>
              <p>{message.content}</p>
            </div>
          ))}

          {messages.length === 1 && (
            <div className="twin__starters">
              <span>TRY ASKING</span>
              {starterQuestions.map((question) => (
                <button key={question} onClick={() => void ask(question)}>
                  {question}
                </button>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="twin__message twin__message--assistant">
              <span className="twin__message-icon"><Bot size={14} /></span>
              <div className="twin__thinking">
                <i /><i /><i />
                <span>Reviewing career context</span>
              </div>
            </div>
          )}

          {error && (
            <div className="twin__error">
              <span>{error}</span>
              <button onClick={() => void ask(messages.at(-1)?.content ?? "")}>Retry</button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="twin__form" onSubmit={submit}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 2000))}
            onKeyDown={handleKeyDown}
            placeholder="Ask about experience, skills, or fit…"
            rows={1}
            aria-label="Your question"
          />
          <button type="submit" disabled={!input.trim() || isLoading} aria-label="Send question">
            {isLoading ? <LoaderCircle className="twin__loader" size={18} /> : <Send size={18} />}
          </button>
        </form>
        <p className="twin__disclaimer">AI responses are grounded in Zubair&apos;s verified profile.</p>
      </section>
    </div>
  );
}
