// apps/web/src/lib/brand.ts
export const BRAND = {
  name: 'Ordelva',
  legalName: 'Ordelva Technologies Ltd',
  tagline: 'One workspace. Your entire team. Complete clarity.',
  description: 'Ordelva brings projects, people, performance and customer relationships together, helping organisations turn daily activity into measurable business outcomes.',
  domain: 'ordelva.com',
  supportEmail: 'support@ordelva.com',
  securityEmail: 'security@ordelva.com',
  salesEmail: 'sales@ordelva.com',
  socialHandle: '@ordelva',
  foundedYear: 2026,
  colors: {
    primary: '#6366F1',
    accent: '#8B5CF6',
  },
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://workpulse-eta.vercel.app',
} as const

// Helper to safely build URLs
export const brandUrl = (path: string = '') => `${BRAND.appUrl.replace(/\/$/, '')}${path}`