// apps/web/src/lib/marketing-data.ts
import { BRAND } from '@/lib/brand'
import { CheckSquare, Clock, FolderKanban, Users, BarChart3, ShieldCheck, Zap, Globe } from 'lucide-react'

// Restored export - used by robots.ts, sitemap.ts, and (marketing)/page.tsx
export const SITE_URL = BRAND.appUrl

// Restored export - used by (marketing)/page.tsx and components/marketing/faq.tsx
export const FAQS = [
  {
    q: 'What is Ordelva?',
    question: 'What is Ordelva?',
    a: 'Ordelva is a Team Operating System that unifies projects, people, performance, and customer relationships. It replaces multiple disconnected tools with one workspace that turns daily activity into measurable business outcomes.',
    answer: 'Ordelva is a Team Operating System that unifies projects, people, performance, and customer relationships. It replaces multiple disconnected tools with one workspace that turns daily activity into measurable business outcomes.',
  },
  {
    q: 'How is it different from Notion, Asana, or Monday?',
    question: 'How is it different from Notion, Asana, or Monday?',
    a: 'Unlike project-only tools, Ordelva also handles GPS-verified attendance, in-app approval workflows, CRM, HR, and AI-powered performance reporting. You get the full picture of your team in one place instead of juggling four tools.',
    answer: 'Unlike project-only tools, Ordelva also handles GPS-verified attendance, in-app approval workflows, CRM, HR, and AI-powered performance reporting. You get the full picture of your team in one place instead of juggling four tools.',
  },
  {
    q: 'How does the free trial work?',
    question: 'How does the free trial work?',
    a: 'Every new workspace starts with a 14-day full-feature trial. No credit card required. After 14 days, you can choose a paid plan or your workspace becomes read-only. You can upgrade at any time from Settings → Billing.',
    answer: 'Every new workspace starts with a 14-day full-feature trial. No credit card required. After 14 days, you can choose a paid plan or your workspace becomes read-only. You can upgrade at any time from Settings → Billing.',
  },
  {
    q: 'Is my data secure?',
    question: 'Is my data secure?',
    a: 'Yes. Ordelva uses Row Level Security (RLS) so your workspace data can never be accessed by other customers. All authentication is handled through battle-tested providers, and we never store payment card details.',
    answer: 'Yes. Ordelva uses Row Level Security (RLS) so your workspace data can never be accessed by other customers. All authentication is handled through battle-tested providers, and we never store payment card details.',
  },
  {
    q: 'Can I invite my whole team?',
    question: 'Can I invite my whole team?',
    a: 'Yes. Each plan includes a set number of seats (Starter: 5, Growth: 15, Professional: 30, Business: 60). You can add extra seats for a small monthly fee. Invites are sent by email and include a secure acceptance link.',
    answer: 'Yes. Each plan includes a set number of seats (Starter: 5, Growth: 15, Professional: 30, Business: 60). You can add extra seats for a small monthly fee. Invites are sent by email and include a secure acceptance link.',
  },
  {
    q: 'Do you support remote and hybrid teams?',
    question: 'Do you support remote and hybrid teams?',
    a: 'Absolutely. Attendance uses GPS to verify clock-ins, so remote work is tracked just like in-office work. Managers can see who clocked in from where, along with delivery progress and blockers in one dashboard.',
    answer: 'Absolutely. Attendance uses GPS to verify clock-ins, so remote work is tracked just like in-office work. Managers can see who clocked in from where, along with delivery progress and blockers in one dashboard.',
  },
  {
    q: 'What if I need to cancel?',
    question: 'What if I need to cancel?',
    a: 'You can cancel any time from Settings → Billing. Your workspace remains active until the end of your current billing period. All your data stays intact and exportable.',
    answer: 'You can cancel any time from Settings → Billing. Your workspace remains active until the end of your current billing period. All your data stays intact and exportable.',
  },
  {
    q: 'Do you offer enterprise plans?',
    question: 'Do you offer enterprise plans?',
    a: 'Yes. Contact our team at hello@ordelva.com for custom pricing, SLA guarantees, single sign-on (SSO), and dedicated support.',
    answer: 'Yes. Contact our team at hello@ordelva.com for custom pricing, SLA guarantees, single sign-on (SSO), and dedicated support.',
  },
]

export const MARKETING_FEATURES = [
  {
    title: 'Task & Project Management',
    description: 'Keep your team aligned with Kanban boards, task dependencies, and real-time progress tracking.',
    icon: FolderKanban,
  },
  {
    title: 'GPS-Accurate Attendance',
    description: 'Staff clock in and out from their phones. Managers verify locations instantly.',
    icon: Clock,
  },
  {
    title: 'Daily Work Logs',
    description: 'Daily standups with automatic blocker escalation to keep projects moving forward.',
    icon: CheckSquare,
  },
  {
    title: 'Team Analytics & KPIs',
    description: 'Historical reporting, delivery rates, and AI-driven insights to measure true performance.',
    icon: BarChart3,
  },
  {
    title: 'CRM & Pipeline',
    description: 'Track leads, contacts, and deals alongside your project delivery in one unified workspace.',
    icon: Users,
  },
  {
    title: 'Enterprise Security',
    description: 'Row Level Security, audit trails, and session revocation keep your data locked down.',
    icon: ShieldCheck,
  },
]

export const MARKETING_STATS = [
  { label: 'Active Workspaces', value: '1,200+' },
  { label: 'Tasks Delivered', value: '4.5M' },
  { label: 'Countries', value: '24' },
  { label: 'Uptime', value: '99.99%' },
]

export const MARKETING_TESTIMONIALS = [
  {
    quote: `${BRAND.name} completely changed how we run our agency. We replaced three separate tools and actually know where projects stand now.`,
    author: 'Sarah Jenkins',
    role: 'COO, Nexus Agency',
  },
  {
    quote: 'The GPS attendance feature alone saved us hours of payroll reconciliation every month.',
    author: 'David O.',
    role: 'Operations Manager',
  },
]