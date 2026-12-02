// apps/web/src/lib/pricing-data.ts
export type PlanTier = 'starter' | 'growth' | 'professional' | 'business' | 'enterprise'

export const PRICING_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for small teams getting organized.',
    price: { monthly: 19, annual: 16 },
    seats: 5,
    features: [
      'Up to 5 team members',
      'Projects & Kanban boards',
      'Daily work logs',
      'Basic attendance tracking',
      'Community support',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'Scale your team with CRM and HR tools.',
    price: { monthly: 39, annual: 33 },
    seats: 15,
    features: [
      'Up to 15 team members',
      'Everything in Starter',
      'CRM & Deals Pipeline',
      'HR & Approvals',
      'Advanced analytics',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'For established teams that need deep insights.',
    price: { monthly: 79, annual: 67 },
    seats: 30,
    features: [
      'Up to 30 team members',
      'Everything in Growth',
      'Custom KPI scoring',
      'Ask Ordelva AI insights',
      'Custom brand colour',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Multi-location support and priority access.',
    price: { monthly: 149, annual: 126 },
    seats: 60,
    features: [
      'Up to 60 team members',
      'Everything in Professional',
      'Multi-location attendance',
      'Expanded AI allowance',
      'Priority support',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
]