import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/ui/card'

/** A titled group of component examples, e.g. "Forms" */
export function ShowcaseSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">{children}</div>
    </section>
  )
}

/** One component example, with its file name under src/ui */
export function Demo({
  name,
  file,
  full,
  children,
}: {
  name: string
  file: string
  full?: boolean
  children: ReactNode
}) {
  return (
    <Card id={file} className={full ? 'lg:col-span-2' : undefined}>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
        <CardDescription className="font-mono text-xs">@/ui/{file}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-start gap-3">{children}</CardContent>
    </Card>
  )
}
