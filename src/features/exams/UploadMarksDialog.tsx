import { AlertTriangle, CheckCircle2, FileSpreadsheet, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { markSheetService, getErrorMessage } from '@/services'
import type { MarkSheet, UploadPreview } from '@/types'
import { Alert, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog'
import { Spinner } from '@/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { cn } from 'cn'
import { markText } from '@/lib/exams'

/**
 * Upload a filled template: the server checks every row and nothing is saved yet.
 * "Put marks in the sheet" copies the good rows into the grid; the teacher then reviews and saves.
 */
export function UploadMarksDialog({
  sheet,
  open,
  onOpenChange,
  onApply,
}: {
  sheet: MarkSheet
  open: boolean
  onOpenChange: (open: boolean) => void
  onApply: (rows: UploadPreview['rows']) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<UploadPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const practical = sheet.paper.practicalMax !== null

  const reset = () => {
    setFile(null)
    setPreview(null)
    setError(null)
    if (input.current) input.current.value = ''
  }

  async function check(f: File) {
    setFile(f)
    setPreview(null)
    setError(null)
    setPending(true)
    try {
      setPreview(await markSheetService.upload(sheet.id, f))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setPending(false)
    }
  }

  const good = preview?.rows.filter((r) => r.studentId && !r.errors.length) ?? []
  const bad = preview?.rows.filter((r) => r.errors.length) ?? []

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset()
        onOpenChange(o)
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Upload marks from Excel or CSV</DialogTitle>
          <DialogDescription>
            Use the downloaded template for {sheet.class.name} {sheet.subject.name}. Rows are matched by admission number. Nothing is saved
            until you press Save in the sheet.
          </DialogDescription>
        </DialogHeader>

        <input
          ref={input}
          type="file"
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void check(f)
          }}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files[0]
            if (f) void check(f)
          }}
          className="flex w-full flex-col items-center gap-2 rounded-md border border-dashed p-6 text-sm text-muted-foreground transition-colors hover:bg-muted/50"
        >
          {pending ? <Spinner /> : <FileSpreadsheet className="size-6" />}
          {file ? (
            <span>
              <span className="font-medium text-foreground">{file.name}</span> · choose another file
            </span>
          ) : (
            <span>Click to choose a .xlsx or .csv file, or drop it here (up to 1 MB)</span>
          )}
        </button>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle />
            <AlertTitle>Couldn’t read the file</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {preview && preview.fileErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle />
            <AlertTitle>Check the file</AlertTitle>
            <AlertDescription>
              <ul className="list-disc pl-4">
                {preview.fileErrors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {preview && preview.rows.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4" /> {good.length} row{good.length === 1 ? '' : 's'} ready
              </span>
              {bad.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-destructive">
                  <AlertTriangle className="size-4" /> {bad.length} with problems (skipped)
                </span>
              )}
              {preview.missing.length > 0 && (
                <span className="text-muted-foreground">
                  {preview.missing.length} student{preview.missing.length === 1 ? '' : 's'} not in the file:{' '}
                  {preview.missing
                    .slice(0, 4)
                    .map((m) => (m.rollNo ? `Roll ${m.rollNo}` : m.name))
                    .join(', ')}
                  {preview.missing.length > 4 && ', …'}
                </span>
              )}
            </div>
            <div className="max-h-80 overflow-auto rounded-md border">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead className="w-14">Row</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead className="text-right">Theory</TableHead>
                    {practical && <TableHead className="text-right">Practical</TableHead>}
                    <TableHead>Check</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...bad, ...preview.rows.filter((r) => !r.errors.length)].map((r) => (
                    <TableRow key={r.row} className={cn(r.errors.length > 0 && 'bg-destructive/5')}>
                      <TableCell className="text-muted-foreground tabular-nums">{r.row}</TableCell>
                      <TableCell>
                        <div className="font-medium">{r.name ?? '—'}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.rollNo !== null && `Roll ${r.rollNo} · `}
                          {r.admissionNo ?? 'no admission no'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{markText(r.theory, r.isAbsent)}</TableCell>
                      {practical && <TableCell className="text-right tabular-nums">{markText(r.practical, r.isAbsent)}</TableCell>}
                      <TableCell className="text-xs">
                        {r.errors.length ? (
                          <span className="text-destructive">{r.errors.join('; ')}</span>
                        ) : r.blank ? (
                          <span className="text-muted-foreground">Empty: clears this student</span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">OK</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!good.length}
            onClick={() => {
              onApply(good)
              reset()
              onOpenChange(false)
            }}
          >
            <Upload />
            Put {good.length || ''} row{good.length === 1 ? '' : 's'} in the sheet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
