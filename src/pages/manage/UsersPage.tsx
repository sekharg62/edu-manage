import { ChevronLeft, ChevronRight, Pencil, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLE_ORDER, ROLE_TONES, ROLES, type Role } from '@/constants'
import { useAuth } from '@/features/auth'
import { useUserMutations, useUsers } from '@/features/users/hooks'
import { RoleBadges } from '@/features/users/RoleBadges'
import { UserFormDialog } from '@/features/users/UserFormDialog'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { formatDate, formatMobile, initials } from '@/lib/format'
import type { User } from '@/types'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { ConfirmDialog } from '@/ui/confirm-dialog'
import { EmptyState } from '@/ui/empty-state'
import { ErrorState } from '@/ui/error-state'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/ui/input-group'
import { PageHeader } from '@/ui/page-header'
import { Skeleton } from '@/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { cn } from 'cn'

const PAGE_SIZE = 20

/** Every staff login of the school and what each can open. School admins only. */
export function UsersPage() {
  const { user: me } = useAuth()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<Role | null>(null)
  const [page, setPage] = useState(1)
  const q = useDebouncedValue(search.trim(), 300)
  const users = useUsers({ page, limit: PAGE_SIZE, ...(q && { search: q }), ...(role && { role }) })
  const { remove } = useUserMutations()
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)

  const meta = users.data?.meta
  const rows = users.data?.data ?? []

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Users & roles"
        description="Everyone who can sign in to your school, and what each can open. One person can hold several roles."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus /> Add user
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {ROLE_ORDER.map((r) => (
          <div key={r} className="rounded-lg border bg-card p-3">
            <span className={cn('inline-block rounded px-1.5 py-0.5 text-xs font-medium', ROLE_TONES[r])}>{ROLE_LABELS[r]}</span>
            <p className="mt-1.5 text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[r]}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="h-9 w-full sm:max-w-xs">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search name or mobile" value={search} onChange={(e) => (setSearch(e.target.value), setPage(1))} aria-label="Search users" />
        </InputGroup>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Filter by role">
          {[null, ...ROLE_ORDER].map((r) => (
            <Button
              key={r ?? 'all'}
              size="sm"
              role="radio"
              aria-checked={role === r}
              variant={role === r ? 'default' : 'outline'}
              onClick={() => (setRole(r), setPage(1))}
            >
              {r ? ROLE_LABELS[r] : 'All'}
            </Button>
          ))}
        </div>
        {meta && <span className="ms-auto text-sm text-muted-foreground">{meta.total} {meta.total === 1 ? 'user' : 'users'}</span>}
      </div>

      {users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : !users.data ? (
        <Skeleton className="h-80 w-full" />
      ) : rows.length === 0 ? (
        <div className="rounded-lg border bg-card">
          <EmptyState icon={ShieldCheck} title="No one matches" description="Try another search or role." />
        </div>
      ) : (
        <div className={cn('overflow-x-auto rounded-lg border bg-card', users.isPlaceholderData && 'opacity-60')}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-4">Name</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead className="hidden md:table-cell">Added</TableHead>
                <TableHead className="w-24 pe-4 text-end">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => {
                const isMe = u.id === me?.id
                return (
                  <TableRow key={u.id}>
                    <TableCell className="ps-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8 rounded-md">
                          <AvatarFallback className="rounded-md bg-muted text-xs">{initials(u.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium">{u.name}</span>
                            {isMe && <Badge variant="outline">You</Badge>}
                          </div>
                          {u.email && <p className="truncate text-xs text-muted-foreground">{u.email}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums">{formatMobile(u.mobile)}</TableCell>
                    <TableCell>
                      <RoleBadges roles={u.roles} />
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell">{formatDate(u.createdAt)}</TableCell>
                    <TableCell className="pe-4">
                      <div className="flex justify-end gap-1">
                        <RowButton label={`Edit ${u.name}`} onClick={() => setEditing(u)}>
                          <Pencil />
                        </RowButton>
                        <RowButton label={isMe ? 'You can’t delete yourself' : `Delete ${u.name}`} disabled={isMe} onClick={() => setDeleting(u)}>
                          <Trash2 />
                        </RowButton>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 border-t px-4 py-3 text-sm">
              <span className="text-muted-foreground">
                Page {meta.page} of {meta.totalPages}
              </span>
              <Button variant="outline" size="icon" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" aria-label="Next page" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>
                <ChevronRight />
              </Button>
            </div>
          )}
        </div>
      )}

      {editing && <UserFormDialog user={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete ${deleting?.name}?`}
        description={
          deleting?.roles.includes(ROLES.TEACHER)
            ? 'They can no longer sign in, and are removed as class teacher, subject teacher and from the timetable. Attendance and receipts they recorded stay.'
            : 'They can no longer sign in. Receipts and records they made stay.'
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => remove.mutateAsync(deleting!.id)}
        successMessage="User deleted"
      />
    </div>
  )
}

function RowButton({ label, children, onClick, disabled }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={disabled ? 0 : -1}>
          <Button variant="ghost" size="icon" className="size-8" aria-label={label} onClick={onClick} disabled={disabled}>
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
