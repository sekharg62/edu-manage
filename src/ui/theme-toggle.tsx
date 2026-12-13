import { Check, Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { THEMES, THEME_LABELS, type Theme } from "@/constants"
import { Button } from "@/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/ui/dropdown-menu"

export const THEME_ICONS: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, system: Monitor }

/** Header button: pick Light, Dark or follow the system setting. */
function ThemeToggle() {
  const { theme = THEMES.SYSTEM, setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <Sun className="scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {Object.values(THEMES).map((t) => {
          const Icon = THEME_ICONS[t]
          return (
            <DropdownMenuItem key={t} onClick={() => setTheme(t)}>
              <Icon /> {THEME_LABELS[t]}
              {theme === t && <Check className="ms-auto" />}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { ThemeToggle }
