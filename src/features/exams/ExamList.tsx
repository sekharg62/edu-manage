import { ClipboardList, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ROUTES } from '@/constants'
import { useIsAdmin } from '@/features/auth'
import type { ExamKind } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { ExamDialog } from './ExamDialog'
import { useExams } from './hooks'
import { ExamStatusBadge, KindLabel, SheetProgress } from './shared'
import { examDates } from '@/lib/exams'

/** Every exam and class test of the current year. */
export function ExamList() {
  const isAdmin = useIsAdmin()
  const navigate = useNavigate()
  const [kind, setKind] = useState<ExamKind | 'ALL'>('ALL')
  const [creating, setCreating] = useState(false)
  const exams = useExams(kind === 'ALL' ? {} : { kind })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <SelectTrigger className="w-44" aria-label="Show">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All exams and tests</SelectItem>
            <SelectItem value="SCHOOL_EXAM">School exams</SelectItem>
            <SelectItem value="CLASS_TEST">Class tests</SelectItem>
          </SelectContent>
        </Select>
        <Button className="ml-auto" onClick={() => setCreating(true)}>
          <Plus />
          {isAdmin ? 'New exam' : 'New class test'}
        </Button>
      </div>

      {exams.isError ? (
        <ErrorState error={exams.error} onRetry={() => exams.refetch()} />
      ) : exams.isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : exams.data.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState
            icon={ClipboardList}
            title="No exams yet"
            description={
              isAdmin
                ? 'Create the first exam of the year, e.g. Unit test 1 or Half-yearly.'
                : 'School exams appear here once an admin opens them. You can set a class test for your own subject.'
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Marks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exams.data.map((e) => (
                <TableRow key={e.id} className="cursor-pointer" onClick={() => navigate(ROUTES.manageExam(e.id))}>
                  <TableCell>
                    <Link to={ROUTES.manageExam(e.id)} className="font-medium hover:underline" onClick={(ev) => ev.stopPropagation()}>
                      {e.name}
                    </Link>
                    <div>
                      <KindLabel kind={e.kind} countsInResult={e.countsInResult} />
                      {e.kind === 'CLASS_TEST' && (
                        <span className="text-xs text-muted-foreground">
                          {' '}
                          · {e.subjects.join(', ')}
                          {e.createdBy && ` · ${e.createdBy.name}`}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm">{examDates(e.startDate, e.endDate)}</TableCell>
                  <TableCell>
                    <ExamStatusBadge status={e.status} />
                  </TableCell>
                  <TableCell>
                    {e.status === 'DRAFT' ? (
                      <span className="text-xs text-muted-foreground">Set up subjects, then open</span>
                    ) : (
                      <SheetProgress counts={e.progress} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ExamDialog
        key={String(creating)}
        open={creating}
        onOpenChange={setCreating}
        onCreated={(e) => navigate(ROUTES.manageExam(e.id, e.kind === 'SCHOOL_EXAM' ? 'papers' : 'progress'))}
      />
    </div>
  )
}
