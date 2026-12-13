import { Outlet, useLocation } from 'react-router'
import { SIDEBAR_STATE_COOKIE } from '@/constants'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/ui/breadcrumb'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/ui/sidebar'
import { ThemeToggle } from '@/ui/theme-toggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { AppSidebar } from './AppSidebar'
import { ALL_NAV_ITEMS } from './nav-items'

/** Sidebar starts the way the user left it (the sidebar saves this cookie on every toggle). */
function sidebarStartsOpen() {
  return !document.cookie.split('; ').includes(`${SIDEBAR_STATE_COOKIE}=false`)
}

/** Shell for every signed-in page: collapsible sidebar + top bar. */
export function ManageLayout() {
  const { pathname } = useLocation()
  const current = ALL_NAV_ITEMS.find((item) => pathname === item.url || pathname.startsWith(item.url + '/'))

  return (
    <SidebarProvider defaultOpen={sidebarStartsOpen()}>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger className="-ms-1" />
            </TooltipTrigger>
            <TooltipContent>Toggle sidebar (Ctrl+B)</TooltipContent>
          </Tooltip>
          <div aria-hidden className="me-1 h-4 w-px bg-border" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:block">Manage</BreadcrumbItem>
              {current && (
                <>
                  <BreadcrumbSeparator className="hidden sm:block" />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{current.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ms-auto">
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
