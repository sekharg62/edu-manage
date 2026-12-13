import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/ui/button'
import { BasicsSection } from './sections/BasicsSection'
import { DataDisplaySection } from './sections/DataDisplaySection'
import { FeedbackSection } from './sections/FeedbackSection'
import { FormsSection } from './sections/FormsSection'
import { LayoutSection } from './sections/LayoutSection'
import { MessagingSection } from './sections/MessagingSection'
import { NavigationSection } from './sections/NavigationSection'
import { OverlaysSection } from './sections/OverlaysSection'

const sections = [
  { id: 'basics', label: 'Basics' },
  { id: 'forms', label: 'Forms' },
  { id: 'overlays', label: 'Overlays' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'data', label: 'Data display' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'layout', label: 'Layout' },
  { id: 'messaging', label: 'Messaging' },
]

/** Living style guide: every component in src/ui with an example. Route: /components */
export default function ComponentsPage() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    return () => document.documentElement.classList.remove('dark')
  }, [dark])

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
          <span className="font-semibold">UI Components</span>
          <nav className="hidden flex-1 gap-1 overflow-x-auto md:flex">
            {sections.map((s) => (
              <Button key={s.id} variant="ghost" size="sm" asChild>
                <a href={`#${s.id}`}>{s.label}</a>
              </Button>
            ))}
          </nav>
          <Button
            variant="outline"
            size="icon"
            className="ms-auto"
            aria-label="Toggle dark mode"
            onClick={() => setDark((d) => !d)}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Component library</h1>
          <p className="mt-1 text-muted-foreground">
            Every component in <code className="font-mono text-sm">src/ui</code>, with a school-themed
            example. Import with <code className="font-mono text-sm">@/ui/&lt;name&gt;</code>.
          </p>
        </div>
        <BasicsSection />
        <FormsSection />
        <OverlaysSection />
        <NavigationSection />
        <DataDisplaySection />
        <FeedbackSection />
        <LayoutSection />
        <MessagingSection />
      </main>
    </div>
  )
}
