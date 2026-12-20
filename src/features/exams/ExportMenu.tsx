import { Download } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { examService, getErrorMessage } from '@/services'
import type { FileFormat } from '@/types'
import { Button } from '@/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/dropdown-menu'
import { Spinner } from '@/ui/spinner'

/**
 * Results file for the print shop: one row per student, plain columns, as Excel or CSV.
 * `scopes` lists what can be exported (whole exam, a class, a section).
 */
export function ExportMenu({
  examId,
  scopes,
  disabledReason,
  variant = 'outline',
}: {
  examId: string
  scopes: { label: string; classId?: string; gradeId?: string }[]
  disabledReason?: string | null
  variant?: 'outline' | 'default'
}) {
  const [busy, setBusy] = useState(false)
  async function run(format: FileFormat, scope: { classId?: string; gradeId?: string }) {
    setBusy(true)
    try {
      await examService.export(examId, format, scope)
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} disabled={busy || !!disabledReason} title={disabledReason ?? undefined}>
          {busy ? <Spinner /> : <Download />}
          Download results
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-96 w-64 overflow-y-auto">
        {scopes.map((s, i) => (
          <div key={s.label}>
            {i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel className="text-xs text-muted-foreground">{s.label}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => void run('xlsx', s)}>Excel (.xlsx)</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void run('csv', s)}>CSV (.csv)</DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
