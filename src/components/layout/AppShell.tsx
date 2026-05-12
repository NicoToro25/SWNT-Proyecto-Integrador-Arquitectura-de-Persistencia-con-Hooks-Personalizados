import type { ReactNode } from 'react'

export interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div>
          <p className="app-shell__eyebrow">TaskMaster AI</p>
          <h1 className="app-shell__title">Base profesional React + TypeScript + Supabase</h1>
        </div>
      </header>

      <main className="app-shell__content">{children}</main>
    </div>
  )
}
