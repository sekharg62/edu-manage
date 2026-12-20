import { AlertCircle, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { useState } from 'react'
import { ROLES } from '@/constants'
import { useAuth } from '@/features/auth'
import { DeleteTeacherDialog } from '@/features/teachers/DeleteTeacherDialog'
import { TeacherFormDialog } from '@/features/teachers/TeacherFormDialog'
import { useTeachers } from '@/features/teachers/use-teachers'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatMobile, initials } from '@/lib/format'
import { getErrorMessage } from '@/services'
import type { Teacher } from '@/types'
import { Alert, AlertDescription } from '@/ui/alert'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/ui/input-group'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'

const PAGE_SIZE = 20

type FormState = { open: false } | { open: true; teacher: Teacher | null }

export function TeachersPage() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)
  const query = useTeachers({ page, limit: PAGE_SIZE, ...(debouncedSearch && { search: debouncedSearch }) })
  const [form, setForm] = useState<FormState>({ open: false })
  const [toDelete, setToDelete] = useState<Teacher | null>(null)

  const teachers = query.data?.data ?? []
  const meta = query.data?.meta
  const from = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0
  const to = meta ? Math.min(meta.page * meta.limit, meta.total) : 0

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Teachers</h1>
          <p className="text-sm text-muted-foreground">
            Teachers sign in with your school code and their mobile number.
          </p>
        </div>
        <Button onClick={() => setForm({ open: true, teacher: null })}>
          <Plus /> Add teacher
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <InputGroup className="h-9 w-full sm:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search name, mobile or code"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            aria-label="Search teachers"
          />
        </InputGroup>
        {meta && (
          <p className="text-sm text-muted-foreground">
            {meta.total} {meta.total === 1 ? 'teacher' : 'teachers'}
          </p>
        )}
      </div>

      {query.isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription className="flex flex-wrap items-center gap-3">
            {getErrorMessage(query.error)}
            <Button size="sm" variant="outline" onClick={() => query.refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-4">Name</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead className="hidden md:table-cell">Employee code</TableHead>
                <TableHead className="hidden lg:table-cell">Designation</TableHead>
                <TableHead className="hidden lg:table-cell">Joined</TableHead>
                <TableHead className="w-12 pe-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.isPending ? (
                Array.from({ length: 5 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell className="ps-4" colSpan={6}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  </TableRow>
                ))
              ) : teachers.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={6} className="py-16 text-center">
                    <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                      <Users className="size-5" />
                    </div>
                    {debouncedSearch ? (
                      <p className="text-sm text-muted-foreground">No teachers match “{debouncedSearch}”.</p>
                    ) : (
                      <>
                        <p className="font-medium">No teachers yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">Add your first teacher to get started.</p>
                        <Button className="mt-4" size="sm" onClick={() => setForm({ open: true, teacher: null })}>
                          <Plus /> Add teacher
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                teachers.map((t) => (
                  <TableRow key={t.id} className={query.isPlaceholderData ? 'opacity-60' : undefined}>
                    <TableCell className="ps-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8 rounded-md">
                          <AvatarFallback className="rounded-md bg-muted text-xs">{initials(t.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium">{t.name}</span>
                            {t.roles.includes(ROLES.SCHOOL_ADMIN) && <Badge variant="secondary">Admin</Badge>}
                            {t.roles.includes(ROLES.FINANCE) && <Badge variant="secondary">Finance</Badge>}
                            {t.id === user?.id && <Badge variant="outline">You</Badge>}
                          </div>
                          {t.email && <p className="truncate text-xs text-muted-foreground">{t.email}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{formatMobile(t.mobile)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {t.employeeCode ? <span className="font-mono text-xs">{t.employeeCode}</span> : '—'}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{t.designation ?? '—'}</TableCell>
                    <TableCell className="hidden whitespace-nowrap lg:table-cell">
                      {t.joiningDate ? formatDate(t.joiningDate) : '—'}
                    </TableCell>
                    <TableCell className="pe-4 text-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Actions for ${t.name}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => setForm({ open: true, teacher: t })}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            disabled={t.id === user?.id}
                            onSelect={() => setToDelete(t)}
                          >
                            <Trash2 /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                {from}–{to} of {meta.total}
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
        <TeacherFormDialog
          key={form.teacher?.id ?? 'new'}
          open
          onOpenChange={(open) => !open && setForm({ open: false })}
          teacher={form.teacher}
          currentUserId={user?.id}
        />
      )}
      <DeleteTeacherDialog teacher={toDelete} onOpenChange={(open) => !open && setToDelete(null)} />
    </div>
  )
}
