// apps/web/src/components/shell/command-palette.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import {
  LayoutDashboard, CheckSquare, FolderKanban, Users, Clock,
  FileText, Settings, Plus, Search, Sparkles, Shield, Target
} from 'lucide-react'

export default function CommandPalette({ user }: { user: any }) {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  // Toggle the menu when ⌘K is pressed
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = (command: () => void) => {
    setOpen(false)
    command()
  }

  const isManager = user?.roleLevel <= 2

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/50 backdrop-blur-sm"
    >
      <div className="w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden bg-[var(--bg-surface)] border-[var(--border)] animate-in fade-in zoom-in-95 duration-200">
        <Command.Input
          placeholder="Type a command or search..."
          className="w-full h-14 px-5 text-base bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border-b border-[var(--border)] focus:outline-none"
        />
        <Command.List className="max-h-[300px] overflow-y-auto p-2 scrollbar-thin">
          <Command.Empty className="py-6 text-center text-sm text-[var(--text-muted)]">
            No results found.
          </Command.Empty>

          <Command.Group heading="Navigation" className="text-xs font-semibold text-[var(--text-muted)] px-2 py-1.5 uppercase tracking-wider">
            <Command.Item onSelect={() => runCommand(() => router.push('/dashboard'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <LayoutDashboard className="w-4 h-4 text-[var(--text-muted)]" /> Go to Dashboard
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/tasks'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <CheckSquare className="w-4 h-4 text-[var(--text-muted)]" /> My Tasks
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/projects'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <FolderKanban className="w-4 h-4 text-[var(--text-muted)]" /> Projects
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/team'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <Users className="w-4 h-4 text-[var(--text-muted)]" /> Team Directory
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/standup'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <FileText className="w-4 h-4 text-[var(--text-muted)]" /> Work Log
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/attendance'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <Clock className="w-4 h-4 text-[var(--text-muted)]" /> My Attendance
            </Command.Item>
          </Command.Group>

          {isManager && (
            <Command.Group heading="Manager & Admin" className="text-xs font-semibold text-[var(--text-muted)] px-2 py-1.5 mt-2 uppercase tracking-wider">
              <Command.Item onSelect={() => runCommand(() => router.push('/analytics'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
                <Sparkles className="w-4 h-4 text-indigo-400" /> Analytics & Insights
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => router.push('/attendance/manage'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
                <Users className="w-4 h-4 text-[var(--text-muted)]" /> Team Attendance
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => router.push('/goals'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
                <Target className="w-4 h-4 text-[var(--text-muted)]" /> Goals & KPIs
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => router.push('/audit'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
                <Shield className="w-4 h-4 text-[var(--text-muted)]" /> Audit Trail
              </Command.Item>
            </Command.Group>
          )}

          <Command.Group heading="Quick Actions" className="text-xs font-semibold text-[var(--text-muted)] px-2 py-1.5 mt-2 uppercase tracking-wider">
            <Command.Item onSelect={() => runCommand(() => router.push('/tasks/new'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <Plus className="w-4 h-4 text-emerald-500" /> Create New Task
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/projects/new'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <Plus className="w-4 h-4 text-blue-500" /> Create New Project
            </Command.Item>
            <Command.Item onSelect={() => runCommand(() => router.push('/settings/billing'))} className="flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] data-[selected=true]:bg-[var(--bg-elevated)]">
              <Settings className="w-4 h-4 text-[var(--text-muted)]" /> Billing & Settings
            </Command.Item>
          </Command.Group>
        </Command.List>
      </div>
    </Command.Dialog>
  )
}