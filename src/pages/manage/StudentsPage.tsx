import { ChevronLeft, ChevronRight, GraduationCap, MoreHorizontal, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { STUDENT_STATUS_LABELS, STUDENT_STATUSES } from '@/constants'
import { useClasses, useCurrentAcademicYear, useStudentMutations, useStudents } from '@/features/academics/hooks'
import { ClassSelect } from '@/features/academics/pickers'
import { SetupNeeded } from '@/features/academics/SetupNeeded'
import { useIsAdmin } from '@/features/auth'
import { StudentDetailsSheet } from '@/features/students/StudentDetailsSheet'
import { StudentFormDialog } from '@/features/students/StudentFormDialog'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatMobile } from '@/lib/format'
import type { Student, StudentStatus } from '@/types'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/ui/dropdown-menu'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/ui/input-group'
import { PageHeader } from '@/ui/page-header'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'

const PAGE_SIZE = 20
const ALL = 'ALL'

type FormState = { open: false } | { open: true; student: Student | null }

export function StudentsPage() {
  const isAdmin = useIsAdmin()
  const [params, setParams] = useSearchParams()
  const classId = params.get('classId')
  const [status, setStatus] = useState<StudentStatus | typeof ALL>('ACTIVE')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const year = useCurrentAcademicYear()
  const classes = useClasses({}, !!year.data)
  const query = useStudents(
    {
      page,
      limit: PAGE_SIZE,
      ...(classId && { classId }),
      ...(status !== ALL && { status }),
      ...(debouncedSearch && { search: debouncedSearch }),
    },
    !!year.data,
  )
  const { remove } = useStudentMutations()
  const [form, setForm] = useState<FormState>({ open: false })
  const [viewing, setViewing] = useState<Student | null>(null)
  const [toDelete, setToDelete] = useState<Student | null>(null)

  const students = query.data?.data ?? []
  const meta = query.data?.meta
  const hasClasses = (classes.data?.length ?? 0) > 0
  const filtered = !!(classId || debouncedSearch || status !== 'ACTIVE')

  const setClassId = (id: string | null) => {
    setParams(id ? { classId: id } : {}, { replace: true })
    setPage(1)
  }

  if (year.isSuccess && !year.data) return <Shell><SetupNeeded step="year" /></Shell>
  if (classes.isSuccess && !hasClasses) return <Shell><SetupNeeded step="sections" /></Shell>

  const addButton = isAdmin && (
    <Button onClick={() => setForm({ open: true, student: null })} disabled={!hasClasses}>
      <Plus /> Register student
    </Button>
  )

  return (
    <Shell actions={addButton}>
      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="h-9 w-full sm:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Name, admission no or parent mobile"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search students"
          />
        </InputGroup>
        <ClassSelect value={classId} onChange={setClassId} classes={classes.data ?? []} allLabel="All sections" className="w-40" />
        <Select value={status} onValueChange={(v) => { setStatus(v as StudentStatus | typeof ALL); setPage(1) }}>
          <SelectTrigger className="w-36" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any status</SelectItem>
            {STUDENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{STUDENT_STATUS_LABELS[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {meta && (
          <p className="ms-auto text-sm text-muted-foreground">
            {meta.total} {meta.total === 1 ? 'student' : 'students'}
          </p>
        )}
      </div>

      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          {query.isPending ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)}
            </div>
          ) : students.length === 0 ? (
            filtered ? (
              <EmptyState icon={Search} title="No students match" description="Try another section, status or search." />
            ) : (
              <EmptyState
                icon={GraduationCap}
                title="No students yet"
                description={isAdmin ? 'Register students with their guardians’ contact details.' : 'Your school admin hasn’t registered students yet.'}
                action={addButton}
              />
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16 ps-4">Roll</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead className="hidden md:table-cell">Primary guardian</TableHead>
                  <TableHead className="hidden lg:table-cell">Status</TableHead>
                  {isAdmin && <TableHead className="w-12 pe-4"><span className="sr-only">Actions</span></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((s) => {
                  const g = s.guardians[0]
                  return (
                    <TableRow
                      key={s.id}
                      className={query.isPlaceholderData ? 'cursor-pointer opacity-60' : 'cursor-pointer'}
                      onClick={() => setViewing(s)}
                    >
                      <TableCell className="ps-4 tabular-nums text-muted-foreground">{s.rollNo ?? '—'}</TableCell>
                      <TableCell>
                        <button type="button" className="text-start font-medium hover:underline" onClick={(e) => { e.stopPropagation(); setViewing(s) }}>
                          {s.name}
                        </button>
                        <p className="font-mono text-xs text-muted-foreground">{s.admissionNo}</p>
                      </TableCell>
                      <TableCell>{s.class.name}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        {g ? (
                          <>
                            <span>{g.name}</span>
                            <p className="text-xs tabular-nums text-muted-foreground">{formatMobile(g.mobile)}</p>
                          </>
                        ) : '—'}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Badge variant={s.status === 'ACTIVE' ? 'secondary' : 'outline'}>{STUDENT_STATUS_LABELS[s.status]}</Badge>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="pe-4 text-end" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" aria-label={`Actions for ${s.name}`}>
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => setForm({ open: true, student: s })}>
                                <Pencil /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(s)}>
                                <Trash2 /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1 || query.isFetching} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft /> Previous
                </Button>
                <Button variant="outline" size="sm" disabled={page >= meta.totalPages || query.isFetching} onClick={() => setPage((p) => p + 1)}>
                  Next <ChevronRight />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {form.open && (
        <StudentFormDialog key={form.student?.id ?? 'new'} student={form.student} defaultClassId={classId} onClose={() => setForm({ open: false })} />
      )}
      <StudentDetailsSheet
        student={viewing}
        onClose={() => setViewing(null)}
        onEdit={isAdmin ? (s) => { setViewing(null); setForm({ open: true, student: s }) } : undefined}
      />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name}?`}
        description="Their guardians, attendance and marks are deleted too. If they have fee records, mark them as Left instead."
        onConfirm={() => remove.mutateAsync(toDelete!.id)}
        successMessage={`${toDelete?.name} deleted`}
      />
    </Shell>
  )
}

function Shell({ children, actions }: { children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Students" description="Students of the current academic year, with their guardians’ contacts." actions={actions} />
      {children}
    </div>
  )
}
