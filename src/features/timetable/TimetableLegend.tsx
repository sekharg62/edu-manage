import { X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/ui/button'
import { COLOR_BY_LABELS, type ColorBy, type Focus, type LegendItem } from './colors'

/**
 * Colour key above a timetable. Click a chip to highlight that subject or teacher everywhere;
 * click it again (or "Show all") to clear.
 */
export function TimetableLegend({
  items,
  focus,
  onFocus,
  colorBy,
  onColorBy,
  colorOptions = ['subject', 'teacher'],
}: {
  items: LegendItem[]
  focus: Focus
  onFocus: (focus: Focus) => void
  colorBy?: ColorBy
  /** Shows the Subject / Teacher switch */
  onColorBy?: (by: ColorBy) => void
  colorOptions?: ColorBy[]
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Colour key">
      {onColorBy && (
        <div className="me-1 inline-flex rounded-md border p-0.5 text-xs" role="radiogroup" aria-label="Colour by">
          {colorOptions.map((by) => (
            <button
              key={by}
              type="button"
              role="radio"
              aria-checked={colorBy === by}
              onClick={() => onColorBy(by)}
              className={cn('rounded px-2 py-1 font-medium text-muted-foreground', colorBy === by && 'bg-primary text-primary-foreground')}
            >
              By {COLOR_BY_LABELS[by].toLowerCase()}
            </button>
          ))}
        </div>
      )}
      {items.map((item) => {
        const active = focus?.kind === item.focus.kind && focus.id === item.focus.id
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={active}
            onClick={() => onFocus(active ? null : item.focus)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-accent',
              active ? item.swatch.chip : 'bg-background',
              focus && !active && 'opacity-60',
            )}
          >
            <span className={cn('size-2.5 rounded-full', item.swatch.dot)} aria-hidden />
            {item.label}
            <span className="tabular-nums opacity-60">{item.count}</span>
          </button>
        )
      })}
      {focus && (
        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => onFocus(null)}>
          <X /> Show all
        </Button>
      )}
    </div>
  )
}
