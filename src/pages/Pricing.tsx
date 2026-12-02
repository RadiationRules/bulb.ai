import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Sparkles } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { PLANS } from '@/lib/plans';

export default function Pricing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  useEffect(() => { document.title = 'Pricing — BulbAI'; }, []);

  const choose = (id: string) => {
    if (id === 'free') return navigate(user ? '/dashboard' : '/auth');
    if (!user) return navigate(`/auth?redirect=${encodeURIComponent(`/checkout?plan=${id}`)}`);
    navigate(`/checkout?plan=${id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 pt-28 pb-20">
        <header className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-yellow-500/40 bg-yellow-500/10 px-3 py-1 text-sm text-yellow-300">
            <Crown className="h-4 w-4" aria-hidden="true" /> Plans & pricing
          </span>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold">Build more with BulbAI</h1>
          <p className="mt-4 text-muted-foreground text-lg">Credits refresh every day at midnight UTC. Upgrade or cancel anytime.</p>
        </header>
        <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
          {PLANS.map((p, i) => (
            <section
              key={p.id}
              aria-labelledby={`plan-${p.id}`}
              style={{ animationDelay: `${i * 100}ms` }}
              className={`relative flex flex-col rounded-2xl border p-6 sm:p-8 backdrop-blur-xl bg-card/60 animate-fade-in transition-transform hover:-translate-y-1 ${p.popular ? 'border-yellow-500/60 shadow-[0_0_40px_-10px_rgba(234,179,8,0.5)]' : 'border-border/60'}`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-yellow-500 px-3 py-1 text-xs font-semibold text-black">
                  <Sparkles className="h-3 w-3" aria-hidden="true" /> Most popular
                </span>
              )}
              <h2 id={`plan-${p.id}`} className="text-2xl font-bold">{p.name}</h2>
              <p className="text-muted-foreground mt-1">{p.tagline}</p>
              <p className="mt-6"><span className="text-5xl font-bold">${p.price}</span><span className="text-muted-foreground">/month</span></p>
              <ul className="mt-6 space-y-3 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="h-5 w-5 text-success shrink-0" aria-hidden="true" />{f}</li>
                ))}
              </ul>
              <Button
                onClick={() => choose(p.id)}
                className={`mt-8 min-h-11 w-full ${p.popular ? 'bg-yellow-500 text-black hover:bg-yellow-400' : ''}`}
                variant={p.id === 'free' ? 'outline' : 'default'}
              >
                {p.id === 'free' ? 'Start free' : `Upgrade to ${p.name}`}
              </Button>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
