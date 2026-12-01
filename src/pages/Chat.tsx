import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import { AiActivityIndicator } from '@/components/AiActivityIndicator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

const RenderContent = ({ content }: { content: string }) => {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w+)?\n?([\s\S]*?)```/);
          return <CodeBlock key={index} language={match?.[1] || 'code'} code={(match?.[2] || '').trim()} />;
        }
        return part ? <span key={index} className="whitespace-pre-wrap break-words">{part}</span> : null;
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
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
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
    toast.success('Prompt sent');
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
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/80 px-3 py-3 backdrop-blur-sm sm:px-4">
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

      <main className="flex min-h-0 flex-1 flex-col">
        <ScrollArea className="flex-1 px-3 sm:px-4" ref={scrollRef}>
          <div className="mx-auto max-w-3xl space-y-5 py-6" aria-label="Conversation messages">
            {messages.length === 0 && (
              <div className="px-2 py-12 text-center sm:py-20">
                <BulbIcon className="mx-auto mb-4 h-16 w-16 opacity-70" animated />
                <h2 className="mb-2 text-2xl font-bold">What should we build?</h2>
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
                  message.role === 'user' ? 'bg-primary text-primary-foreground' : 'border border-border/60 bg-card',
                )}>
                  {message.images?.length ? (
                    <div className="mb-2 flex flex-wrap gap-2">
                      {message.images.map((image, imageIndex) => (
                        <img key={imageIndex} src={image} alt={`Attachment ${imageIndex + 1}`} className="max-w-[180px] rounded-lg" />
                      ))}
                    </div>
                  ) : null}
                  <div className="text-sm leading-relaxed">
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
              {isLoading && <AiActivityIndicator stage={aiStage} detail={stageDetail || 'Working on your request…'} />}
            </div>
          </div>
        </ScrollArea>

        <div className="shrink-0 border-t border-border bg-card/80 p-3 backdrop-blur-sm sm:p-4">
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
            <div className="flex items-center gap-2">
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" aria-label="Upload reference images" />
              <Button type="button" variant="outline" size="icon" className="h-11 w-11 shrink-0" onClick={() => fileInputRef.current?.click()} disabled={isLoading} aria-label="Attach images">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={isLoading ? 'Draft your next prompt while Claude responds…' : 'Ask BulbAI anything…'}
                className="h-11 min-w-0 flex-1"
                aria-label="Message Claude Sonnet 5"
                maxLength={10000}
              />
              {isLoading ? (
                <Button type="button" onClick={() => { stopGeneration(); toast.info('Response stopped'); }} variant="destructive" className="h-11 shrink-0 px-3 sm:px-4">Stop</Button>
              ) : (
                <Button type="submit" disabled={!input.trim()} className="h-11 w-11 shrink-0 px-0 sm:w-auto sm:px-4" aria-label="Send prompt">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Send</span>
                </Button>
              )}
            </div>
            <p className="text-center text-[11px] text-muted-foreground">Enter to send. You can keep drafting while a response streams.</p>
          </form>
        </div>
      </main>
    </div>
  );
}
