import { ChevronsUpDown, GraduationCap, Home, IndianRupee, Settings, Users } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/ui/accordion'
import { Button } from '@/ui/button'
import { DirectionProvider } from '@/ui/direction'
import { Tabs, TabsList, TabsTrigger } from '@/ui/tabs'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/ui/collapsible'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/ui/resizable'
import { ScrollArea } from '@/ui/scroll-area'
import { Separator } from '@/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/ui/sidebar'
import { Demo, ShowcaseSection } from '../Showcase'

const classes = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`)

export function LayoutSection() {
  return (
    <ShowcaseSection id="layout" title="Layout" description="Structure and big page pieces">
      <Demo name="Sidebar" file="sidebar" full>
        {/* translate-z-0 makes this box the containing block for the fixed sidebar, keeping the demo inside the card */}
        <div className="h-80 w-full transform-[translateZ(0)] overflow-hidden rounded-lg border [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full">
          <SidebarProvider className="h-full">
            <Sidebar collapsible="icon">
              <SidebarHeader>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton size="lg">
                      <GraduationCap />
                      <span className="font-semibold">Edu Manage</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarHeader>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>School</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton isActive tooltip="Home">
                          <Home /> <span>Home</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Students">
                          <Users /> <span>Students</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>1248</SidebarMenuBadge>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton tooltip="Fees">
                          <IndianRupee /> <span>Fees</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
              <SidebarFooter>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Settings">
                      <Settings /> <span>Settings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarFooter>
            </Sidebar>
            <SidebarInset>
              <header className="flex h-12 items-center gap-2 border-b px-3">
                <SidebarTrigger />
                <Separator orientation="vertical" className="h-4" />
                <span className="text-sm font-medium">Home</span>
              </header>
              <div className="p-4 text-sm text-muted-foreground">
                Click the toggle to collapse the sidebar to icons.
              </div>
            </SidebarInset>
          </SidebarProvider>
        </div>
      </Demo>

      <Demo name="Accordion" file="accordion">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="fees">
            <AccordionTrigger>How are late fees calculated?</AccordionTrigger>
            <AccordionContent>₹50 per day after the due date, up to ₹1,000.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="attendance">
            <AccordionTrigger>Can teachers edit past attendance?</AccordionTrigger>
            <AccordionContent>Only admins can edit attendance older than 24 hours.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Demo>

      <Demo name="Collapsible" file="collapsible">
        <Collapsible className="w-full space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Class 10-A subjects (6)</span>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Toggle">
                <ChevronsUpDown />
              </Button>
            </CollapsibleTrigger>
          </div>
          <div className="rounded-md border px-3 py-2 text-sm">Mathematics</div>
          <CollapsibleContent className="space-y-2">
            {['Science', 'English', 'Hindi', 'Social Science', 'Computer'].map((s) => (
              <div key={s} className="rounded-md border px-3 py-2 text-sm">
                {s}
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </Demo>

      <Demo name="Scroll Area" file="scroll-area">
        <ScrollArea className="h-48 w-full rounded-md border">
          <div className="p-3">
            {classes.map((c, i) => (
              <div key={c}>
                {i > 0 && <Separator className="my-2" />}
                <div className="text-sm">{c}</div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Demo>

      <Demo name="Resizable" file="resizable">
        <ResizablePanelGroup orientation="horizontal" className="min-h-40 rounded-lg border">
          <ResizablePanel defaultSize="40%">
            <div className="flex h-full items-center justify-center p-4 text-sm">Class list</div>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="60%">
            <div className="flex h-full items-center justify-center p-4 text-sm">Student details</div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </Demo>
      <Demo name="Direction (RTL support)" file="direction">
        <DirectionProvider dir="rtl">
          <div dir="rtl" className="w-full space-y-2 text-sm">
            <p className="text-muted-foreground">Components inside follow right-to-left order (e.g. Urdu).</p>
            <Tabs defaultValue="a">
              <TabsList>
                <TabsTrigger value="a">پہلا</TabsTrigger>
                <TabsTrigger value="b">دوسرا</TabsTrigger>
                <TabsTrigger value="c">تیسرا</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </DirectionProvider>
      </Demo>
    </ShowcaseSection>
  )
}
