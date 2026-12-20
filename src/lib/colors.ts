/**
 * Colour swatches for timetable cells, legends and chips. Each works in light and dark mode.
 * Class strings are written out in full so Tailwind keeps them.
 */
export interface Swatch {
  /** Cell background, border and text */
  cell: string
  /** Strong left edge of a cell */
  accent: string
  /** Small solid dot */
  dot: string
  /** Legend chip when selected */
  chip: string
}

/** Ordered so neighbouring entries differ most in hue (the first keys get the clearest contrast). */
export const PALETTE: Swatch[] = [
  { cell: 'bg-sky-50 border-sky-200 text-sky-950 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-50', accent: 'border-l-sky-500', dot: 'bg-sky-500', chip: 'bg-sky-100 border-sky-300 text-sky-900 dark:bg-sky-500/25 dark:border-sky-400/50 dark:text-sky-50' },
  { cell: 'bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-50', accent: 'border-l-amber-500', dot: 'bg-amber-500', chip: 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-500/25 dark:border-amber-400/50 dark:text-amber-50' },
  { cell: 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-50', accent: 'border-l-emerald-500', dot: 'bg-emerald-500', chip: 'bg-emerald-100 border-emerald-300 text-emerald-900 dark:bg-emerald-500/25 dark:border-emerald-400/50 dark:text-emerald-50' },
  { cell: 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-50', accent: 'border-l-rose-500', dot: 'bg-rose-500', chip: 'bg-rose-100 border-rose-300 text-rose-900 dark:bg-rose-500/25 dark:border-rose-400/50 dark:text-rose-50' },
  { cell: 'bg-violet-50 border-violet-200 text-violet-950 dark:bg-violet-500/15 dark:border-violet-500/30 dark:text-violet-50', accent: 'border-l-violet-500', dot: 'bg-violet-500', chip: 'bg-violet-100 border-violet-300 text-violet-900 dark:bg-violet-500/25 dark:border-violet-400/50 dark:text-violet-50' },
  { cell: 'bg-lime-50 border-lime-200 text-lime-950 dark:bg-lime-500/15 dark:border-lime-500/30 dark:text-lime-50', accent: 'border-l-lime-500', dot: 'bg-lime-500', chip: 'bg-lime-100 border-lime-300 text-lime-900 dark:bg-lime-500/25 dark:border-lime-400/50 dark:text-lime-50' },
  { cell: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-950 dark:bg-fuchsia-500/15 dark:border-fuchsia-500/30 dark:text-fuchsia-50', accent: 'border-l-fuchsia-500', dot: 'bg-fuchsia-500', chip: 'bg-fuchsia-100 border-fuchsia-300 text-fuchsia-900 dark:bg-fuchsia-500/25 dark:border-fuchsia-400/50 dark:text-fuchsia-50' },
  { cell: 'bg-orange-50 border-orange-200 text-orange-950 dark:bg-orange-500/15 dark:border-orange-500/30 dark:text-orange-50', accent: 'border-l-orange-500', dot: 'bg-orange-500', chip: 'bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-500/25 dark:border-orange-400/50 dark:text-orange-50' },
  { cell: 'bg-teal-50 border-teal-200 text-teal-950 dark:bg-teal-500/15 dark:border-teal-500/30 dark:text-teal-50', accent: 'border-l-teal-500', dot: 'bg-teal-500', chip: 'bg-teal-100 border-teal-300 text-teal-900 dark:bg-teal-500/25 dark:border-teal-400/50 dark:text-teal-50' },
  { cell: 'bg-indigo-50 border-indigo-200 text-indigo-950 dark:bg-indigo-500/15 dark:border-indigo-500/30 dark:text-indigo-50', accent: 'border-l-indigo-500', dot: 'bg-indigo-500', chip: 'bg-indigo-100 border-indigo-300 text-indigo-900 dark:bg-indigo-500/25 dark:border-indigo-400/50 dark:text-indigo-50' },
  { cell: 'bg-yellow-50 border-yellow-200 text-yellow-950 dark:bg-yellow-500/15 dark:border-yellow-500/30 dark:text-yellow-50', accent: 'border-l-yellow-500', dot: 'bg-yellow-500', chip: 'bg-yellow-100 border-yellow-300 text-yellow-900 dark:bg-yellow-500/25 dark:border-yellow-400/50 dark:text-yellow-50' },
  { cell: 'bg-pink-50 border-pink-200 text-pink-950 dark:bg-pink-500/15 dark:border-pink-500/30 dark:text-pink-50', accent: 'border-l-pink-500', dot: 'bg-pink-500', chip: 'bg-pink-100 border-pink-300 text-pink-900 dark:bg-pink-500/25 dark:border-pink-400/50 dark:text-pink-50' },
  { cell: 'bg-green-50 border-green-200 text-green-950 dark:bg-green-500/15 dark:border-green-500/30 dark:text-green-50', accent: 'border-l-green-500', dot: 'bg-green-500', chip: 'bg-green-100 border-green-300 text-green-900 dark:bg-green-500/25 dark:border-green-400/50 dark:text-green-50' },
  { cell: 'bg-red-50 border-red-200 text-red-950 dark:bg-red-500/15 dark:border-red-500/30 dark:text-red-50', accent: 'border-l-red-500', dot: 'bg-red-500', chip: 'bg-red-100 border-red-300 text-red-900 dark:bg-red-500/25 dark:border-red-400/50 dark:text-red-50' },
  { cell: 'bg-cyan-50 border-cyan-200 text-cyan-950 dark:bg-cyan-500/15 dark:border-cyan-500/30 dark:text-cyan-50', accent: 'border-l-cyan-500', dot: 'bg-cyan-500', chip: 'bg-cyan-100 border-cyan-300 text-cyan-900 dark:bg-cyan-500/25 dark:border-cyan-400/50 dark:text-cyan-50' },
  { cell: 'bg-blue-50 border-blue-200 text-blue-950 dark:bg-blue-500/15 dark:border-blue-500/30 dark:text-blue-50', accent: 'border-l-blue-500', dot: 'bg-blue-500', chip: 'bg-blue-100 border-blue-300 text-blue-900 dark:bg-blue-500/25 dark:border-blue-400/50 dark:text-blue-50' },
]

/** Stable number for a string, so a key gets the same colour every time. */
function hash(key: string) {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (Math.imul(31, h) + key.charCodeAt(i)) | 0
  return Math.abs(h)
}

/**
 * Colours for a known set of keys (e.g. all subjects): sorted keys take the palette in order,
 * so up to 16 keys never share a colour, and a key keeps its colour on every page.
 */
export function colorScale(keys: Iterable<string>): (key: string) => Swatch {
  const sorted = [...new Set(keys)].sort()
  const index = new Map(sorted.map((k, i) => [k, i]))
  return (key) => PALETTE[(index.get(key) ?? hash(key)) % PALETTE.length]
}
