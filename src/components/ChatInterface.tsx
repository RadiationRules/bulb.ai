import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, MessageCircle, Minimize2, Send, RotateCcw, ImagePlus, Trash2, Sparkles, Zap, Brain, Code2 } from "lucide-react";
import { BulbIcon } from "./BulbIcon";
import { useChat } from "@/hooks/useChat";
import { cn } from "@/lib/utils";
import { LiveCodeOverlay } from "./LiveCodeOverlay";
import { SuggestionChips } from "./SuggestionChips";
import { toast } from "sonner";

const STARTER_PROMPTS = [
  "Plan a landing page",
  "Explain a coding concept",
  "Help me debug an issue",
  "Suggest a project structure",
];

const CodeHighlight = ({ content }: { content: string }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const parts = content.split(/(```[\s\S]*?```)/g);

  const copyCode = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      toast.success("Code copied");
      window.setTimeout(() => setCopiedIndex(null), 900);
    } catch {
      toast.error("Could not copy the code. Select it and copy manually.");
    }
  };

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
          const language = match?.[1] || "code";
          const code = (match?.[2] || part.slice(3, -3)).trim();

          return (
            <div key={index} className="my-3 overflow-hidden rounded-lg border border-border/60 bg-background/60">
              <div className="flex items-center justify-between border-b border-border/60 bg-muted/50 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1" aria-hidden="true">
                    <div className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
                    <div className="h-2.5 w-2.5 rounded-full bg-bulb-glow/70" />
                    <div className="h-2.5 w-2.5 rounded-full bg-success/70" />
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{language}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="ghost" size="sm" className="h-8 px-2" onClick={() => copyCode(code, index)} aria-label={`Copy ${language} code`}>
                    <span className="text-xs text-muted-foreground">{copiedIndex === index ? "Copied" : "Copy"}</span>
                  </Button>
                  <Code2 className="h-3 w-3 text-primary" aria-hidden="true" />
                </div>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-sm leading-relaxed"><code>{code}</code></pre>
            </div>
          );
        }
        return <span key={index} className="break-words">{part}</span>;
      })}
    </>
  );
};

interface ChatInterfaceProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onClose: () => void;
}

export const ChatInterface = ({ isFullscreen, onToggleFullscreen, onClose }: ChatInterfaceProps) => {
  const [input, setInput] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const { messages, isLoading, currentFile, sendMessage, clearMessages, stopGeneration } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = scrollRef.current;
    const viewport = root?.querySelector("[data-radix-scroll-area-viewport]") as HTMLElement | null;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isFullscreen, onClose]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(event.target.files || []).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) setImages((previous) => [...previous, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    event.target.value = "";
  };

  const sendPrompt = async (prompt: string) => {
    const message = prompt.trim();
    if (!message) {
      toast.info("Type a message or choose a starter prompt.");
      return;
    }
    if (isLoading) {
      toast.info("Claude is still responding. Your draft is safe—send it when this answer finishes.");
      return;
    }
    const attachedImages = images;
    setInput("");
    setImages([]);
    toast.success("Prompt sent");
    await sendMessage(message, undefined, attachedImages);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await sendPrompt(input);
  };

  const handleClear = async () => {
    await clearMessages();
    toast.success("Conversation cleared");
  };

  const getCurrentCode = () => {
    if (!isLoading || !currentFile) return null;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === "assistant") {
      return lastMessage.content.match(/```[\w]*\n?([\s\S]*?)(?:```|$)/)?.[1] || null;
    }
    return null;
  };

  if (!isFullscreen) {
    return (
      <Button
        onClick={onToggleFullscreen}
        className="tech-gradient button-hover-glow fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg"
        aria-label="Open BulbAI assistant"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </Button>
    );
  }

  const liveCode = getCurrentCode();

  return (
    <div className="fixed inset-0 z-50 flex h-dvh flex-col bg-background/95 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-label="BulbAI AI assistant">
      {isLoading && currentFile && liveCode && (
        <LiveCodeOverlay code={liveCode} filename={currentFile} isActive onClose={stopGeneration} />
      )}

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/50 p-3 sm:p-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="relative shrink-0">
            <BulbIcon className="h-8 w-8" animated />
            <Sparkles className="absolute -right-1 -top-1 h-4 w-4 animate-spin text-bulb-glow" style={{ animationDuration: "3s" }} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate bg-gradient-to-r from-tech-blue via-tech-purple to-bulb-glow bg-clip-text text-lg font-bold text-transparent sm:text-xl">BulbAI</h2>
              {isLoading && currentFile && (
                <div className="hidden items-center gap-2 rounded-full bg-primary/10 px-2 py-1 animate-pulse sm:flex">
                  <Code2 className="h-3 w-3 text-primary" aria-hidden="true" />
                  <span className="font-mono text-xs text-primary">Coding {currentFile}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-bulb-glow" aria-hidden="true" />
              <p className="truncate text-xs text-muted-foreground">Powered by <span className="font-semibold text-primary">Claude Sonnet 5</span></p>
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handleClear} disabled={messages.length === 0 && !isLoading} aria-label="Clear chat" className="min-h-11 min-w-11">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onToggleFullscreen} aria-label="Minimize chat" className="min-h-11 min-w-11">
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close chat" className="min-h-11 min-w-11">
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-3 sm:p-4" ref={scrollRef}>
        <div className="mx-auto max-w-3xl space-y-4" aria-label="Conversation messages">
          {messages.length === 0 && (
            <div className="px-2 py-10 text-center sm:py-12">
              <BulbIcon className="mx-auto mb-4 h-16 w-16 opacity-70" animated />
              <h3 className="mb-2 text-xl font-semibold">Welcome to BulbAI</h3>
              <p className="mx-auto mb-4 max-w-md text-muted-foreground">Ask a question or start with one of these prompts.</p>
              <SuggestionChips suggestions={STARTER_PROMPTS} onSelect={sendPrompt} disabled={isLoading} />
            </div>
          )}

          {messages.map((message, index) => (
            <article key={index} className={cn("flex gap-2 animate-fade-in sm:gap-3", message.role === "user" ? "justify-end" : "justify-start")} aria-label={message.role === "user" ? "Your message" : "Claude response"}>
              {message.role === "assistant" && (
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-tech-blue via-tech-purple to-bulb-glow shadow-lg sm:h-10 sm:w-10">
                  <BulbIcon className="h-5 w-5" />
                </div>
              )}
              <div className={cn(
                "min-w-0 max-w-[88%] break-words rounded-xl px-3 py-3 shadow-lg sm:max-w-[80%] sm:px-4",
                message.role === "user" ? "bg-primary text-primary-foreground" : "border border-border/60 bg-muted",
              )}>
                {message.images && message.images.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {message.images.map((image, imageIndex) => (
                      <img key={imageIndex} src={image} alt={`Attachment ${imageIndex + 1}`} className="max-w-[200px] rounded-lg border border-border/60" />
                    ))}
                  </div>
                )}
                <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {message.role === "assistant" ? <CodeHighlight content={message.content} /> : message.content}
                </div>
              </div>
              {message.role === "user" && (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/80 shadow-lg sm:h-10 sm:w-10">
                  <span className="text-xs font-bold text-primary-foreground sm:text-sm">You</span>
                </div>
              )}
            </article>
          ))}

          <div aria-live="polite" aria-atomic="true">
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex gap-3 animate-fade-in">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-tech-blue via-tech-purple to-bulb-glow animate-pulse">
                  <BulbIcon className="h-5 w-5" />
                </div>
                <div className="rounded-lg border border-border/60 bg-muted px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1" aria-hidden="true">
                      {[0, 1, 2].map((dot) => <div key={dot} className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${dot * 150}ms` }} />)}
                    </div>
                    <span className="text-xs text-muted-foreground">Claude Sonnet 5 is thinking…</span>
                    <Brain className="h-4 w-4 text-tech-purple animate-spin" style={{ animationDuration: "2s" }} aria-hidden="true" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t border-border bg-card/50 p-3 sm:p-4">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-2">
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Images attached to your next message">
              {images.map((image, index) => (
                <div key={index} className="relative">
                  <img src={image} alt={`Attachment ${index + 1}`} className="max-w-[100px] rounded" />
                  <Button type="button" variant="destructive" size="icon" className="absolute -right-2 -top-2 h-7 w-7" onClick={() => setImages((previous) => previous.filter((_, imageIndex) => imageIndex !== index))} aria-label={`Remove attachment ${index + 1}`}>
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" aria-label="Upload reference images" />
            <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => fileInputRef.current?.click()} disabled={isLoading} aria-label="Attach images">
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={isLoading ? "Draft your next prompt…" : "Ask Claude Sonnet 5 anything…"}
              className="h-11 min-w-0 flex-1"
              aria-label="Message Claude Sonnet 5"
              maxLength={10000}
            />
            {isLoading ? (
              <Button type="button" onClick={() => { stopGeneration(); toast.info("Response stopped"); }} variant="destructive" className="h-11 shrink-0 px-3 sm:px-4">Stop</Button>
            ) : (
              <Button type="submit" disabled={!input.trim()} className="h-11 w-11 shrink-0 px-0 sm:w-auto sm:px-4" aria-label="Send prompt">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Send</span>
              </Button>
            )}
          </div>
          <p className="text-center text-[11px] text-muted-foreground">Enter to send. Press Escape to close.</p>
        </form>
      </div>
    </div>
  );
};
