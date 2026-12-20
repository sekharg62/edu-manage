import { toast } from 'sonner'
import { getErrorMessage } from '@/services'
import type { Teacher } from '@/types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/ui/alert-dialog'
import { Spinner } from '@/ui/spinner'
import { useTeacherMutations } from './use-teachers'

/** "Delete teacher?" confirmation. Errors (e.g. last admin) are shown as a toast. */
export function DeleteTeacherDialog({ teacher, onOpenChange }: { teacher: Teacher | null; onOpenChange: (open: boolean) => void }) {
  const { remove } = useTeacherMutations()

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault() // keep the dialog open until the request finishes
    if (!teacher) return
    try {
      await remove.mutateAsync(teacher.id)
      toast.success(`${teacher.name} deleted`)
      onOpenChange(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AlertDialog open={!!teacher} onOpenChange={(o) => !remove.isPending && onOpenChange(o)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {teacher?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            They will no longer be able to sign in. Attendance, notes and receipts they recorded are kept. This can’t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={remove.isPending}>
            {remove.isPending && <Spinner />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
