import * as React from "react"
import { cn } from "cn"

/** Indian national flag (3:2). Inline SVG so it renders the same on every OS. */
function IndianFlag({ className, ...props }: React.ComponentProps<"svg">) {
  const spokes = Array.from({ length: 24 }, (_, i) => (i * 360) / 24)
  return (
    <svg
      data-slot="indian-flag"
      viewBox="0 0 30 20"
      role="img"
      aria-label="India"
      className={cn("h-3.5 w-auto shrink-0 rounded-[2px] ring-1 ring-black/10", className)}
      {...props}
    >
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.667" fill="#FF9933" />
      <rect y="13.333" width="30" height="6.667" fill="#138808" />
      <g transform="translate(15 10)" stroke="#000080" fill="none">
        <circle r="2.9" strokeWidth="0.45" />
        {spokes.map((deg) => (
          <line key={deg} x1="0" y1="0" x2="0" y2="-2.9" strokeWidth="0.18" transform={`rotate(${deg})`} />
        ))}
        <circle r="0.55" fill="#000080" stroke="none" />
      </g>
    </svg>
  )
}

export { IndianFlag }
