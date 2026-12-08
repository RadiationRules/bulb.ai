import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import { AiActivityIndicator } from '@/components/AiActivityIndicator';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BulbIcon } from '@/components/BulbIcon';
import { SuggestionChips } from '@/components/SuggestionChips';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { ArrowLeft, Send, X, RotateCcw, Sparkles, Bot, ImagePlus } from 'lucide-react';

const CHAT_SUGGESTIONS = [
  'Build me a landing page',
  'Create a React todo app',
  'Help me with CSS animations',
  'Write a REST API handler',
  'Explain React hooks',
  'Debug my code',
];

const CodeBlock = ({ language, code }: { language: string; code: string }) => {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Code copied');
      window.setTimeout(() => setCopied(false), 1000);
    } catch {
      toast.error('Could not copy the code. Select it and copy manually.');
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-border/60 bg-background/60">
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/50 px-3 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{language}</span>
        <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={copyCode} aria-label={`Copy ${language} code`}>
          {copied ? 'Copied!' : 'Copy'}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-sm leading-relaxed"><code>{code}</code></pre>
    </div>
  );
};

const renderInline = (text: string) =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((chunk, i) => {
    if (chunk.startsWith('`') && chunk.endsWith('`') && chunk.length > 2)
      return <code key={i} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-primary">{chunk.slice(1, -1)}</code>;
    if (chunk.startsWith('**') && chunk.endsWith('**') && chunk.length > 4)
      return <strong key={i} className="font-semibold text-foreground">{chunk.slice(2, -2)}</strong>;
    return chunk;
  });

const RichText = ({ text }: { text: string }) => (
  <div className="space-y-1.5 break-words">
    {text.split('\n').map((line, i) => {
      const t = line.trim();
      if (!t) return <div key={i} className="h-1" />;
      const h = t.match(/^(#{1,3})\s+(.*)/);
      if (h) return <p key={i} className={cn('pt-2 font-bold text-foreground', h[1].length === 1 ? 'text-lg' : 'text-base')}>{renderInline(h[2])}</p>;
      const li = t.match(/^(?:[-*•]|\d+\.)\s+(.*)/);
      if (li) return <div key={i} className="flex gap-2 pl-1"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" /><span>{renderInline(li[1])}</span></div>;
      return <p key={i}>{renderInline(line)}</p>;
    })}
  </div>
);

const RenderContent = ({ content }: { content: string }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
          return <CodeBlock key={index} language={match?.[1] || 'code'} code={(match?.[2] || '').trim()} />;
        }
        return part ? <RichText key={index} text={part} /> : null;
      })}
    </>
  );
};

export default function Chat() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { messages, isLoading, aiStage, stageDetail, sendMessage, clearMessages, stopGeneration } = useChat('global-chat');
  const [input, setInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate('/auth');
  }, [user, loading, navigate]);

  useEffect(() => {
    requestAnimationFrame(() => {
      const viewport = scrollRef.current?.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement | null;
      if (!viewport) return;
      const nearBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 240;
      if (nearBottom) viewport.scrollTop = viewport.scrollHeight;
    });
  }, [messages]);

  const sendPrompt = async (prompt: string) => {
    const message = prompt.trim();
    if (!message) {
      toast.info('Type a question or choose a starter prompt.');
      return;
    }
    if (isLoading) {
      toast.info('Claude is still responding. Your draft is safe—send it when this answer finishes.');
      return;
    }

    const attachedImages = images;
    setInput('');
    setImages([]);
    await sendMessage(message, undefined, attachedImages);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await sendPrompt(input);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    Array.from(event.target.files || []).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) setImages((previous) => [...previous, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    event.target.value = '';
  };

  const handleClear = async () => {
    await clearMessages();
    toast.success('Conversation cleared');
  };

  if (loading) {
    return <div className="flex h-dvh items-center justify-center bg-background" role="status" aria-label="Loading chat"><BulbIcon className="h-12 w-12 animate-pulse" /></div>;
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-0" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-tech-purple/10 blur-3xl" />
      </div>
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 px-3 py-3 backdrop-blur-sm sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <div className="h-6 w-px bg-border" aria-hidden="true" />
          <div className="flex min-w-0 items-center gap-2">
            <div className="relative shrink-0">
              <BulbIcon className="h-7 w-7" animated />
              <Sparkles className="absolute -right-1 -top-1 h-3 w-3 animate-pulse text-bulb-glow" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate bg-gradient-to-r from-primary to-tech-purple bg-clip-text text-sm font-bold text-transparent sm:text-base">Claude Sonnet 5</h1>
              <p className="truncate text-[10px] leading-none text-muted-foreground sm:text-xs">BulbAI coding companion</p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleClear} disabled={messages.length === 0 && !isLoading} aria-label="Clear conversation">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Clear</span>
        </Button>
      </header>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col">
        <ScrollArea className="flex-1 px-3 sm:px-4" ref={scrollRef}>
          <div className="mx-auto max-w-3xl space-y-5 py-6" aria-label="Conversation messages">
            {messages.length === 0 && (
              <div className="px-2 py-12 text-center sm:py-20">
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-primary/30 bg-card/60 shadow-[0_0_60px_-10px_hsl(var(--primary)/0.6)] backdrop-blur-md">
                  <BulbIcon className="h-12 w-12" animated />
                </div>
                <h2 className="mb-2 bg-gradient-to-r from-foreground via-primary to-tech-purple bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">What should we build?</h2>
                <p className="mx-auto mb-5 max-w-md break-words text-muted-foreground">
                  Ask a coding question, plan a feature, or choose a starter prompt below.
                </p>
                <SuggestionChips suggestions={CHAT_SUGGESTIONS} onSelect={sendPrompt} disabled={isLoading} />
              </div>
            )}

            {messages.map((message, index) => (
              <article key={index} className={cn('flex gap-2 animate-fade-in sm:gap-3', message.role === 'user' ? 'justify-end' : 'justify-start')} aria-label={message.role === 'user' ? 'Your message' : 'Claude response'}>
                {message.role === 'assistant' && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-tech-purple shadow-md">
                    <Bot className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
                  </div>
                )}
                <div className={cn(
                  'min-w-0 max-w-[88%] break-words rounded-2xl px-3 py-3 shadow-sm sm:max-w-[80%] sm:px-4',
                  message.role === 'user'
                    ? 'rounded-br-md bg-gradient-to-br from-primary to-tech-purple text-primary-foreground shadow-lg shadow-primary/20'
                    : 'rounded-bl-md border border-border/60 bg-card/70 backdrop-blur-md',
                )}>
                  {message.images?.length ? (
                    <div className="mb-2 flex flex-wrap gap-2">
                      {message.images.map((image, imageIndex) => (
                        <img key={imageIndex} src={image} alt={`Attachment ${imageIndex + 1}`} className="max-w-[180px] rounded-lg" />
                      ))}
                    </div>
                  ) : null}
                  <div className="text-[15px] leading-relaxed">
                    {message.role === 'assistant' ? <RenderContent content={message.content} /> : <span className="whitespace-pre-wrap">{message.content}</span>}
                  </div>
                </div>
                {message.role === 'user' && (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/80">
                    <span className="text-xs font-bold text-primary-foreground">You</span>
                  </div>
                )}
              </article>
            ))}

            <div aria-live="polite" aria-atomic="true">
              {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                <div className="flex items-center gap-2 pl-11 text-sm text-muted-foreground"><span className="flex gap-1">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${d * 120}ms` }} />)}</span>Claude is starting…</div>
              )}
              {isLoading && <AiActivityIndicator stage={aiStage} detail={stageDetail || 'Working on your request…'} />}
            </div>
          </div>
        </ScrollArea>

        <div className="shrink-0 p-3 sm:p-4">
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-2">
            {images.length > 0 && (
              <div className="flex flex-wrap gap-2" aria-label="Images attached to your next message">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <img src={image} alt={`Attachment ${index + 1}`} className="max-w-[80px] rounded" />
                    <button
                      type="button"
                      onClick={() => setImages((previous) => previous.filter((_, imageIndex) => imageIndex !== index))}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-destructive text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Remove attachment ${index + 1}`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-border/70 bg-card/80 p-2 shadow-xl shadow-primary/5 backdrop-blur-md transition focus-within:border-primary/60 focus-within:shadow-primary/20">
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" aria-label="Upload reference images" />
              <Button type="button" variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-xl" onClick={() => fileInputRef.current?.click()} disabled={isLoading} aria-label="Attach images">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
              </Button>
              <textarea
                value={input}
                rows={1}
                onChange={(event) => {
                  setInput(event.target.value);
                  event.target.style.height = 'auto';
                  event.target.style.height = `${Math.min(event.target.scrollHeight, 200)}px`;
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void sendPrompt(input);
                    (event.target as HTMLTextAreaElement).style.height = 'auto';
                  }
                }}
                placeholder={isLoading ? 'Draft your next prompt while Claude responds…' : 'Ask BulbAI anything…'}
                className="max-h-[200px] min-h-[44px] min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] leading-relaxed placeholder:text-muted-foreground focus:outline-none"
                aria-label="Message Claude Sonnet 5"
                maxLength={10000}
              />
              {isLoading ? (
                <Button type="button" onClick={() => { stopGeneration(); toast.info('Response stopped'); }} variant="destructive" className="h-11 shrink-0 px-3 sm:px-4">Stop</Button>
              ) : (
                <Button type="submit" disabled={!input.trim()} className="h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br from-primary to-tech-purple px-0 sm:w-auto sm:px-4" aria-label="Send prompt">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              )}
            </div>
            <p className="text-center text-[11px] text-muted-foreground">Enter to send · Shift + Enter for a new line</p>
          </form>
        </div>
      </main>
    </div>
  );
}
