import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Lock, Loader2 } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { getPlan } from '@/lib/plans';

export default function Checkout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const plan = getPlan(params.get('plan'));
  const [stage, setStage] = useState<'review' | 'processing' | 'unavailable'>('review');

  useEffect(() => { document.title = 'Checkout — BulbAI'; }, []);
  useEffect(() => {
    if (!loading && !user) navigate(`/auth?redirect=${encodeURIComponent(`/checkout?plan=${params.get('plan') ?? ''}`)}`, { replace: true });
  }, [user, loading, navigate, params]);

  if (!plan || plan.id === 'free') {
    return (
      <div className="min-h-screen bg-background"><Navigation />
        <main className="container mx-auto px-4 pt-32 text-center">
          <h1 className="text-3xl font-bold">Choose a plan first</h1>
          <Button asChild className="mt-6"><Link to="/pricing">See plans</Link></Button>
        </main>
      </div>
    );
  }

  const pay = () => { setStage('processing'); setTimeout(() => setStage('unavailable'), 1200); };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 pt-28 pb-20 max-w-lg">
        <Link to="/pricing" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to plans
        </Link>
        <section className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-6 sm:p-8 animate-fade-in">
          <h1 className="text-2xl font-bold">Checkout</h1>
          <dl className="mt-6 space-y-3">
            <div className="flex justify-between"><dt className="text-muted-foreground">Plan</dt><dd className="font-medium">BulbAI {plan.name}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Daily credits</dt><dd>{plan.credits.toLocaleString()}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Account</dt><dd className="truncate max-w-[60%]">{user?.email}</dd></div>
            <div className="flex justify-between border-t border-border/60 pt-3 text-lg font-bold"><dt>Total today</dt><dd>${plan.price}.00 / month</dd></div>
          </dl>

          {stage === 'unavailable' ? (
            <div role="alert" className="mt-8 rounded-xl border border-yellow-500/50 bg-yellow-500/10 p-4">
              <p className="flex items-center gap-2 font-semibold text-yellow-300"><AlertTriangle className="h-5 w-5" aria-hidden="true" /> Payments are temporarily unavailable</p>
              <p className="mt-2 text-sm text-muted-foreground">We're finishing setting up secure payments. You haven't been charged. Please check back soon — your free daily credits keep working in the meantime.</p>
              <Button variant="outline" className="mt-4 min-h-11 w-full" onClick={() => navigate('/dashboard')}>Back to my projects</Button>
            </div>
          ) : (
            <Button onClick={pay} disabled={stage === 'processing'} className="mt-8 min-h-11 w-full bg-yellow-500 text-black hover:bg-yellow-400">
              {stage === 'processing' ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Connecting to secure checkout…</> : <><Lock className="h-4 w-4" aria-hidden="true" /> Continue to payment</>}
            </Button>
          )}
          <p className="mt-4 text-xs text-muted-foreground text-center">Cancel anytime. Secure payment processing.</p>
        </section>
      </main>
    </div>
  );
}
