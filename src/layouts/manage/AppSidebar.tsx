import { ChevronDown, ChevronsUpDown, GraduationCap, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ROLE_LABELS, ROUTES, STORAGE_KEYS } from '@/constants'
import { LogoutDialog, useAuth } from '@/features/auth'
import { useMySchool } from '@/features/school/use-my-school'
import { formatMobile, initials } from '@/lib/format'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/ui/sidebar'
import { Skeleton } from '@/ui/skeleton'
import { type NavGroup, navGroupsFor } from './nav-items'

export function AppSidebar() {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile, state } = useSidebar()
  const school = useMySchool()
  const { user } = useAuth()
  const groups = navGroupsFor(user?.roles ?? [])
  const [openGroups, setOpenGroups] = useState(() => loadOpenGroups(groups, pathname))
  // In icon-only mode there are no group headings to click, so show every icon
  const iconOnly = state === 'collapsed' && !isMobile
  const toggleGroup = (label: string, open: boolean) =>
    setOpenGroups((prev) => {
      const next = { ...prev, [label]: open }
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_GROUPS, JSON.stringify(next))
      return next
    })
  // On mobile the sidebar is a drawer: close it after choosing a page
  const closeOnMobile = () => isMobile && setOpenMobile(false)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip={school.data?.name ?? 'Edu Manage'}>
              <Link to={ROUTES.MANAGE_DASHBOARD} onClick={closeOnMobile}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                  <GraduationCap className="size-4" />
                </div>
                <div className="grid flex-1 text-start leading-tight">
                  {school.isPending ? (
                    <Skeleton className="h-4 w-28" />
                  ) : (
                    <span className="truncate font-semibold">{school.data?.name ?? 'Edu Manage'}</span>
                  )}
                  <span className="truncate text-xs text-muted-foreground">{school.data?.code}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((group) => (
          <Collapsible
            key={group.label}
            open={iconOnly || openGroups[group.label] !== false}
            onOpenChange={(open) => toggleGroup(group.label, open)}
            className="group/collapsible"
          >
            <SidebarGroup className="py-1">
              <SidebarGroupLabel asChild>
                <CollapsibleTrigger className="w-full cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                  {group.label}
                  <ChevronDown className="ms-auto transition-transform duration-200 group-data-[state=closed]/collapsible:-rotate-90" />
                </CollapsibleTrigger>
              </SidebarGroupLabel>
              <CollapsibleContent>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.url}>
                        <SidebarMenuButton
                          asChild
                          tooltip={item.title}
                          isActive={pathname === item.url || pathname.startsWith(item.url + '/')}
                        >
                          <Link to={item.url} onClick={closeOnMobile}>
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <UserMenu onNavigate={closeOnMobile} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

/** Saved open/closed groups; the group holding the current page always starts open. */
function loadOpenGroups(groups: NavGroup[], pathname: string): Record<string, boolean> {
  let saved: Record<string, boolean> = {}
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SIDEBAR_GROUPS) ?? '{}') as Record<string, boolean>
  } catch {
    // corrupt value: start with everything open
  }
  const current = groups.find((g) => g.items.some((i) => pathname === i.url || pathname.startsWith(i.url + '/')))
  return current ? { ...saved, [current.label]: true } : saved
}

function UserMenu({ onNavigate }: { onNavigate: () => void }) {
  const { user } = useAuth()
  const { isMobile } = useSidebar()
  const [logoutOpen, setLogoutOpen] = useState(false)
  if (!user) return null

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={user.name}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="size-8 rounded-md">
                <AvatarFallback className="rounded-md bg-muted text-foreground">{initials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.roles.map((r) => ROLE_LABELS[r]).join(' · ')}
                </span>
              </div>
              <ChevronsUpDown className="ms-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="font-normal">
              <p className="truncate font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{formatMobile(user.mobile)}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link to={ROUTES.MANAGE_SETTINGS} onClick={onNavigate}>
                  <UserRound /> My profile
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => setLogoutOpen(true)}>
              <LogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
