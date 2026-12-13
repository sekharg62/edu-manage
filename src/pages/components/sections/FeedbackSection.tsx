import { AlertCircle, CheckCircle2, FolderOpen, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/ui/alert'
import { Button } from '@/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/ui/empty'
import { Progress } from '@/ui/progress'
import { Skeleton } from '@/ui/skeleton'
import { Spinner } from '@/ui/spinner'
import { Demo, ShowcaseSection } from '../Showcase'

export function FeedbackSection() {
  const [progress, setProgress] = useState(20)

  useEffect(() => {
    const t = setInterval(() => setProgress((p) => (p >= 100 ? 20 : p + 10)), 800)
    return () => clearInterval(t)
  }, [])

  return (
    <ShowcaseSection id="feedback" title="Feedback" description="Alerts, loading and status">
      <Demo name="Alert" file="alert" full>
        <Alert>
          <Info />
          <AlertTitle>Results publish on 20 Dec</AlertTitle>
          <AlertDescription>Teachers must submit marks by 18 Dec, 5 PM.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline">
              View
            </Button>
          </AlertAction>
        </Alert>
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>23 students have overdue fees</AlertTitle>
          <AlertDescription>Send reminders before the term ends.</AlertDescription>
        </Alert>
      </Demo>

      <Demo name="Toast (Sonner)" file="sonner">
        <Button variant="outline" onClick={() => toast('Attendance saved for 10-A')}>
          Default
        </Button>
        <Button variant="outline" onClick={() => toast.success('Fee payment received')}>
          Success
        </Button>
        <Button variant="outline" onClick={() => toast.error('SMS could not be sent')}>
          Error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.promise(new Promise((r) => setTimeout(r, 1500)), {
              loading: 'Generating report cards…',
              success: 'Report cards ready',
              error: 'Failed',
            })
          }
        >
          Promise
        </Button>
      </Demo>

      <Demo name="Progress" file="progress">
        <div className="grid w-full gap-2">
          <div className="flex justify-between text-sm">
            <span>Syllabus completed</span>
            <span className="tabular-nums text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      </Demo>

      <Demo name="Spinner" file="spinner">
        <Spinner />
        <Button disabled>
          <Spinner /> Saving…
        </Button>
      </Demo>

      <Demo name="Skeleton" file="skeleton">
        <div className="flex w-full items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </Demo>

      <Demo name="Empty" file="empty">
        <Empty className="w-full border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderOpen />
            </EmptyMedia>
            <EmptyTitle>No study notes yet</EmptyTitle>
            <EmptyDescription>Upload notes so students can download them.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button size="sm">
              <CheckCircle2 /> Upload notes
            </Button>
          </EmptyContent>
        </Empty>
      </Demo>
    </ShowcaseSection>
  )
}
