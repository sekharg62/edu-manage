import { Link } from 'react-router'
import { ROUTES, SHEET_STATUS } from '@/constants'
import type { ExamProgress, MarkSheetStatus } from '@/types'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { ClipboardList } from 'lucide-react'
import { cn } from 'cn'
import { useExamProgress } from './hooks'

const SHORT: Record<MarkSheetStatus, string> = { DRAFT: 'Entering', SUBMITTED: 'Waiting', SENT_BACK: 'Sent back', APPROVED: 'Approved' }

/** Sections down, subjects across: who has entered, submitted and had marks approved. */
export function ProgressBoard({ examId }: { examId: string }) {
  const progress = useExamProgress(examId)
  if (progress.isError) return <ErrorState error={progress.error} onRetry={() => progress.refetch()} />
  if (progress.isPending) return <Skeleton className="h-80 w-full" />
  const { sections, subjects } = progress.data
  if (!sections.length)
    return (
      <div className="rounded-lg border bg-card">
        <EmptyState icon={ClipboardList} title="No mark sheets yet" description="They are created when the exam opens for marks." />
      </div>
    )
  return <Board sections={sections} subjects={subjects} examId={examId} />
}

function Board({ sections, subjects, examId }: ExamProgress & { examId: string }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {(Object.keys(SHEET_STATUS) as MarkSheetStatus[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={cn('size-2.5 rounded-sm', SHEET_STATUS[s].dot)} />
            {SHEET_STATUS[s].label}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="sticky left-0 bg-muted/40 px-3 py-2 text-left font-medium backdrop-blur">Section</th>
              {subjects.map((s) => (
                <th key={s.id} className="min-w-24 px-2 py-2 text-left font-medium">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => {
              const approved = sec.sheets.filter((x) => x.status === 'APPROVED').length
              return (
                <tr key={sec.classId} className="border-b last:border-0">
                  <td className="sticky left-0 bg-card px-3 py-2">
                    <Link to={ROUTES.examSection(examId, sec.classId)} className="font-medium hover:underline">
                      {sec.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {approved}/{sec.sheets.length} approved{sec.classTeacher && ` · ${sec.classTeacher.name}`}
                    </div>
                  </td>
                  {subjects.map((sub) => {
                    const sheet = sec.sheets.find((x) => x.subjectId === sub.id)
                    if (!sheet)
                      return (
                        <td key={sub.id} className="px-2 py-2 text-xs text-muted-foreground/60">
                          —
                        </td>
                      )
                    return (
                      <td key={sub.id} className="px-2 py-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              to={ROUTES.markSheet(sheet.id)}
                              className={cn(
                                'flex flex-col rounded-md px-2 py-1 text-xs hover:ring-1 hover:ring-ring',
                                SHEET_STATUS[sheet.status].chip,
                              )}
                            >
                              <span className="font-medium">{SHORT[sheet.status]}</span>
                              <span className="truncate opacity-80">
                                {sheet.status === 'DRAFT' ? `${sheet.entered}/${sec.students}` : (sheet.teacher?.name.split(' ')[0] ?? '')}
                              </span>
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>
                            {sub.name}, {sec.name}: {SHEET_STATUS[sheet.status].label}
                            <br />
                            {sheet.teacher ? sheet.teacher.name : 'No subject teacher (class teacher enters)'} · {sheet.entered} of{' '}
                            {sec.students} entered
                            {sheet.note && (
                              <>
                                <br />“{sheet.note}”
                              </>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
