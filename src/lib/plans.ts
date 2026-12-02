export type PlanId = 'free' | 'pro' | 'max';
export interface Plan { id: PlanId; name: string; price: number; credits: number; tagline: string; features: string[]; popular?: boolean }
export const PLANS: Plan[] = [
  { id: 'free', name: 'Free', price: 0, credits: 100, tagline: 'Start building today', features: ['100 AI credits per day', 'Unlimited projects', 'Community sharing', 'One-click publishing'] },
  { id: 'pro', name: 'Pro', price: 20, credits: 500, tagline: 'For serious builders', popular: true, features: ['500 AI credits per day', 'Smartest AI for big builds', 'Custom subdomains', 'GitHub auto-deploy', 'Priority support'] },
  { id: 'max', name: 'Max', price: 50, credits: 2000, tagline: 'For power users and teams', features: ['2,000 AI credits per day', 'Everything in Pro', 'Fastest response priority', 'Team collaboration', 'Early access to new features'] },
];
export const getPlan = (id?: string | null) => PLANS.find((p) => p.id === id);
