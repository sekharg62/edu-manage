import { ROLE_LABELS, ROLE_ORDER, ROLE_TONES, type Role } from '@/constants'
import { Badge } from '@/ui/badge'
import { cn } from 'cn'


export function RoleBadges({ roles }: { roles: readonly Role[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {ROLE_ORDER.filter((r) => roles.includes(r)).map((r) => (
        <Badge key={r} variant="outline" className={cn(ROLE_TONES[r])}>
          {ROLE_LABELS[r]}
        </Badge>
      ))}
    </div>
  )
}
