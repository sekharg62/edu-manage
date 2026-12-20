import { Mail, Pencil, Phone, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { StudentAttendance } from '@/features/attendance/StudentAttendance'
import { StudentResults } from '@/features/exams/StudentResults'
import { useHasRole } from '@/features/auth'
import { StudentFeeSummary } from '@/features/fees/StudentFeeSummary'
import { FINANCE_ROLES, TEACHING_ROLES, GENDER_LABELS, GUARDIAN_RELATION_LABELS, STUDENT_STATUS_LABELS } from '@/constants'
import { formatDateOnly, formatMobile, initials } from '@/lib/format'
import type { Student } from '@/types'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/ui/sheet'

/** Read-only student profile with guardian contacts (tap to call). */
export function StudentDetailsSheet({ student, onClose, onEdit }: { student: Student | null; onClose: () => void; onEdit?: (s: Student) => void }) {
  const canSeeFees = useHasRole(FINANCE_ROLES)
  const canSeeResults = useHasRole(TEACHING_ROLES)
  return (
    <Sheet open={!!student} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {student && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-3">
                <Avatar className="size-11 rounded-md">
                  <AvatarFallback className="rounded-md">{initials(student.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <SheetTitle className="truncate">{student.name}</SheetTitle>
                  <SheetDescription>
                    {student.class.name}
                    {student.rollNo != null && ` · Roll ${student.rollNo}`} · {student.admissionNo}
                  </SheetDescription>
                </div>
              </div>
              {onEdit && (
                <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={() => onEdit(student)}>
                  <Pencil /> Edit
                </Button>
              )}
            </SheetHeader>

            <div className="space-y-6 px-4 pb-6">
              <section>
                <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Guardians</h3>
                <ul className="space-y-2">
                  {student.guardians.map((g) => (
                    <li key={g.id} className="rounded-md border p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{g.name}</span>
                        <span className="text-sm text-muted-foreground">{GUARDIAN_RELATION_LABELS[g.relation]}</span>
                        {g.isPrimary && (
                          <Badge variant="secondary" className="ms-auto">
                            <Star className="fill-current" /> Primary
                          </Badge>
                        )}
                      </div>
                      {g.occupation && <p className="text-xs text-muted-foreground">{g.occupation}</p>}
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm">
                          <a href={`tel:+91${g.mobile}`}>
                            <Phone /> {formatMobile(g.mobile)}
                          </a>
                        </Button>
                        {g.email && (
                          <Button asChild variant="outline" size="sm">
                            <a href={`mailto:${g.email}`}>
                              <Mail /> Email
                            </a>
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Attendance</h3>
                <StudentAttendance studentId={student.id} />
              </section>
              {canSeeResults && (
                <section>
                  <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Results</h3>
                  <StudentResults studentId={student.id} />
                </section>
              )}
              {canSeeFees && (
                <section>
                  <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Fees</h3>
                  <StudentFeeSummary studentId={student.id} />
                </section>
              )}
              <section>
                <h3 className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">Details</h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  <Row label="Status">
                    <Badge variant={student.status === 'ACTIVE' ? 'secondary' : 'outline'}>{STUDENT_STATUS_LABELS[student.status]}</Badge>
                  </Row>
                  <Row label="Gender">{GENDER_LABELS[student.gender]}</Row>
                  <Row label="Date of birth">{student.dob ? formatDateOnly(student.dob) : '—'}</Row>
                  <Row label="Blood group">{student.bloodGroup ?? '—'}</Row>
                  <Row label="Admitted">{formatDateOnly(student.admissionDate)}</Row>
                  <Row label="Previous school">{student.previousSchool ?? '—'}</Row>
                  <Row label="Address">{student.address ?? '—'}</Row>
                </dl>
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </>
  )
}
