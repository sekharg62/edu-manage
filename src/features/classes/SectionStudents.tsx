import { ArrowRight, GraduationCap, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/constants'
import { useStudents } from '@/features/academics/hooks'
import { StudentDetailsSheet } from '@/features/students/StudentDetailsSheet'
import { StudentFormDialog } from '@/features/students/StudentFormDialog'
import { formatMobile } from '@/lib/format'
import type { ClassSectionDetail, Student } from '@/types'
import { Button } from '@/ui/button'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'

/** Active students of a section in roll order, with the primary guardian's number. */
export function SectionStudents({ section, isAdmin }: { section: ClassSectionDetail; isAdmin: boolean }) {
  const query = useStudents({ classId: section.id, status: 'ACTIVE', limit: 100 })
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [viewing, setViewing] = useState<Student | null>(null)
  const students = query.data?.data ?? []

  const actions = (
    <div className="flex flex-wrap gap-2">
      {isAdmin && (
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus /> Register student
        </Button>
      )}
      {students.length > 0 && (
        <Button size="sm" variant="outline" asChild>
          <Link to={`${ROUTES.MANAGE_STUDENTS}?classId=${section.id}`}>
            Open in Students <ArrowRight />
          </Link>
        </Button>
      )}
    </div>
  )

  return (
    <div className="space-y-4">
      {students.length > 0 && actions}
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          {query.isPending ? (
            <div className="space-y-2 p-4">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
          ) : students.length === 0 ? (
            <EmptyState icon={GraduationCap} title="No students in this section" description={isAdmin ? 'Register students into this section.' : undefined} action={isAdmin && actions} />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16 ps-4">Roll</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Primary guardian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s) => (
                  <TableRow key={s.id} className="cursor-pointer" onClick={() => setViewing(s)}>
                    <TableCell className="ps-4 tabular-nums text-muted-foreground">{s.rollNo ?? '—'}</TableCell>
                    <TableCell>
                      <span className="font-medium">{s.name}</span>
                      <p className="font-mono text-xs text-muted-foreground">{s.admissionNo}</p>
                    </TableCell>
                    <TableCell>
                      {s.guardians[0] ? (
                        <>
                          {s.guardians[0].name}
                          <p className="text-xs tabular-nums text-muted-foreground">{formatMobile(s.guardians[0].mobile)}</p>
                        </>
                      ) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {query.data && query.data.meta.total > students.length && (
            <p className="border-t px-4 py-2 text-sm text-muted-foreground">
              Showing {students.length} of {query.data.meta.total}. Open in Students to see all.
            </p>
          )}
        </div>
      )}

      {(adding || editing) && (
        <StudentFormDialog
          key={editing?.id ?? 'new'}
          student={editing}
          defaultClassId={section.id}
          onClose={() => { setAdding(false); setEditing(null) }}
        />
      )}
      <StudentDetailsSheet
        student={viewing}
        onClose={() => setViewing(null)}
        onEdit={isAdmin ? (s) => { setViewing(null); setEditing(s) } : undefined}
      />
    </div>
  )
}
