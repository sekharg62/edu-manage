import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formatRupees } from '@/lib/money'
import type { FeeStudentHit } from '@/types'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { Spinner } from '@/ui/spinner'
import { cn } from 'cn'
import { useFeeStudentSearch } from './hooks'

/** Type-ahead over name, admission no. or a parent's mobile. Arrow keys + Enter work. */
export function StudentPicker({ onPick, autoFocus }: { onPick: (s: FeeStudentHit) => void; autoFocus?: boolean }) {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 250)
    return () => clearTimeout(t)
  }, [q])

  const search = useFeeStudentSearch(debounced)
  const hits = debounced.trim().length >= 2 ? (search.data ?? []) : []

  function pick(s: FeeStudentHit) {
    onPick(s)
    setQ('')
    setDebounced('')
    setOpen(false)
  }

  return (
    <div ref={box} className="relative" onBlur={(e) => !box.current?.contains(e.relatedTarget) && setOpen(false)}>
      <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        autoFocus={autoFocus}
        value={q}
        role="combobox"
        aria-expanded={open && hits.length > 0}
        aria-controls="fee-student-results"
        aria-label="Find a student"
        placeholder="Student name, admission no. or parent’s mobile"
        className="h-11 ps-9 pe-9 text-base"
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setActive((i) => Math.min(i + 1, hits.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setActive((i) => Math.max(i - 1, 0))
          } else if (e.key === 'Enter' && hits[active]) {
            e.preventDefault()
            pick(hits[active])
          } else if (e.key === 'Escape') setOpen(false)
        }}
      />
      <div className="absolute end-2 top-1/2 -translate-y-1/2">
        {search.isFetching ? (
          <Spinner className="size-4 text-muted-foreground" />
        ) : (
          q && (
            <Button variant="ghost" size="icon" className="size-7" aria-label="Clear" onClick={() => setQ('')}>
              <X />
            </Button>
          )
        )}
      </div>

      {open && debounced.trim().length >= 2 && (
        <ul id="fee-student-results" role="listbox" className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
          {hits.length === 0 && !search.isFetching && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No student matches “{debounced}”</li>}
          {hits.map((s, i) => (
            <li key={s.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                className={cn('flex w-full items-center gap-3 rounded-sm px-3 py-2 text-start text-sm', i === active && 'bg-accent')}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(s)}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{s.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {s.className}
                    {s.rollNo != null && ` · Roll ${s.rollNo}`} · {s.admissionNo}
                  </p>
                </div>
                <span className={cn('text-xs tabular-nums', s.duePaise > 0 ? 'font-semibold text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400')}>
                  {s.duePaise > 0 ? `${formatRupees(s.duePaise)} due` : 'No dues'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
