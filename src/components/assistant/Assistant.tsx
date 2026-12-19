import { Bot, SendHorizontal, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type SubmitEvent } from "react";

import type { Site } from "@/data/schema";
import { answer, greeting, type Block, type Inline, type Reply } from "@/lib/assistant/engine";
import type { Lang } from "@/i18n/ui";

import "./assistant.css";

const STRINGS = {
  en: {
    launcher: "Ask me",
    tip: "Hi! 👋 Got a question about Emran? Ask me!",
    title: "Emran's Assistant",
    subtitle: "Online · answers from this website",
    placeholder: "Ask a question…",
    send: "Send",
    close: "Close",
    note: "Answers are based on the content of this website.",
    chips: ["About Emran", "Skills", "Experience", "Projects", "Certificates", "Languages", "Contact", "CV"],
  },
  de: {
    launcher: "Frag mich",
    tip: "Hallo! 👋 Fragen zu Emran? Frag mich!",
    title: "Emrans Assistent",
    subtitle: "Online · antwortet aus dieser Website",
    placeholder: "Stelle eine Frage…",
    send: "Senden",
    close: "Schließen",
    note: "Antworten basieren auf den Inhalten dieser Website.",
    chips: ["Über Emran", "Fähigkeiten", "Erfahrung", "Projekte", "Zertifikate", "Sprachen", "Kontakt", "Lebenslauf"],
  },
} as const;

interface Message {
  id: number;
  from: "bot" | "user";
  content: Reply | string;
}

interface Props {
  lang: Lang;
  site: Site;
  /** Deploy base such as "/Portfolio", used for links to site files. */
  base: string;
}

const isExternal = (href: string): boolean => /^https?:/.test(href);

function InlineView({ part }: { part: Inline }) {
  if (part.type === "link") {
    return (
      <a
        href={part.href}
        {...(isExternal(part.href) || part.href.endsWith(".pdf")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {part.label}
      </a>
    );
  }
  return part.bold ? <strong>{part.text}</strong> : <>{part.text}</>;
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "text":
      return <p className={block.muted ? "muted" : undefined}>{block.text}</p>;
    case "list":
      return (
        <ul>
          {block.items.map((parts, i) => (
            <li key={i}>
              {parts.map((part, j) => (
                <InlineView key={j} part={part} />
              ))}
            </li>
          ))}
        </ul>
      );
    case "links":
      return (
        <p>
          {block.links.map((l, i) => (
            <span key={l.href}>
              {i > 0 && " · "}
              <InlineView part={l} />
            </span>
          ))}
        </p>
      );
  }
}

export default function Assistant({ lang, site, base }: Props) {
  const text = STRINGS[lang];
  const reduceMotion = useReducedMotion();
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [tip, setTip] = useState(false);

  const nextId = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ctx = useMemo(
    () => ({
      site,
      lang,
      resolveHref: (path: string) => (path.startsWith("/") ? `${base.replace(/\/$/, "")}${path}` : path),
    }),
    [site, lang, base],
  );

  const push = useCallback((from: Message["from"], content: Message["content"]) => {
    nextId.current += 1;
    const id = nextId.current;
    setMessages((list) => [...list, { id, from, content }]);
  }, []);

  // Greet the visitor the first time the chat opens.
  useEffect(() => {
    if (open && messages.length === 0) push("bot", greeting(ctx));
    if (open) window.setTimeout(() => inputRef.current?.focus(), 250);
  }, [open, messages.length, push, ctx]);

  // Keep the newest message in view.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, typing, reduceMotion]);

  // Say hi with a little speech bubble, once per visit.
  useEffect(() => {
    const KEY = "assistant-tip-shown";
    if (sessionStorage.getItem(KEY)) return;
    const show = window.setTimeout(() => {
      setTip(true);
      sessionStorage.setItem(KEY, "1");
    }, 7000);
    const hide = window.setTimeout(() => setTip(false), 19000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  // Close with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = useCallback(
    (question: string) => {
      const trimmed = question.trim();
      if (!trimmed || typing) return;
      push("user", trimmed);
      setTyping(true);
      const reply = answer(trimmed, ctx);
      window.setTimeout(
        () => {
          setTyping(false);
          push("bot", reply);
        },
        reduceMotion ? 0 : 550 + Math.random() * 450,
      );
    },
    [ctx, push, typing, reduceMotion],
  );

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    ask(input);
    setInput("");
  };

  const msgMotion = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            className="chat-panel"
            role="dialog"
            aria-label={text.title}
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            // Scrolling inside the chat must not trigger the page's project panel.
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <div className="chat-header">
              <div className="chat-avatar">
                <Bot size={20} aria-hidden="true" />
              </div>
              <div className="chat-title">
                <strong>{text.title}</strong>
                <span>{text.subtitle}</span>
              </div>
              <button type="button" className="chat-close" aria-label={text.close} onClick={() => setOpen(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="chat-messages" ref={listRef} aria-live="polite">
              {messages.map((message) => (
                <motion.div key={message.id} className={`chat-msg ${message.from}`} {...msgMotion}>
                  {typeof message.content === "string"
                    ? message.content
                    : message.content.map((block, i) => <BlockView key={i} block={block} />)}
                </motion.div>
              ))}
              {typing && (
                <motion.div className="chat-msg bot chat-typing" {...msgMotion} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </motion.div>
              )}
            </div>

            <div className="chat-chips">
              {text.chips.map((chip) => (
                <button key={chip} type="button" className="chat-chip" onClick={() => ask(chip)}>
                  {chip}
                </button>
              ))}
            </div>

            <form className="chat-form" onSubmit={onSubmit}>
              <input
                ref={inputRef}
                className="chat-input"
                type="text"
                autoComplete="off"
                maxLength={300}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={text.placeholder}
                aria-label={text.placeholder}
              />
              <button className="chat-send" type="submit" aria-label={text.send}>
                <SendHorizontal size={17} aria-hidden="true" />
              </button>
            </form>
            <div className="chat-note">{text.note}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {tip && !open && (
          <motion.div
            className="chat-tip"
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
          >
            <button
              type="button"
              className="chat-tip-text"
              onClick={() => {
                setTip(false);
                setOpen(true);
              }}
            >
              {text.tip}
            </button>
            <button type="button" className="chat-tip-close" aria-label={text.close} onClick={() => setTip(false)}>
              <X size={12} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className={`chat-launcher${open ? "open" : ""}`}
        aria-label={text.title}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.6 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: reduceMotion ? 0 : 2.4, type: "spring", stiffness: 260, damping: 18 }}
        whileHover={reduceMotion ? {} : { y: -3, scale: 1.03 }}
        whileTap={reduceMotion ? {} : { scale: 0.96 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            className="chat-launcher-icon"
            initial={reduceMotion ? false : { rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { rotate: 90, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Bot size={22} aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
        {!open && <span className="chat-launcher-label">{text.launcher}</span>}
      </motion.button>
    </>
  );
}
