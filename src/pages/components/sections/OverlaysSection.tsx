import { CalendarDays, Copy, MoreHorizontal, Pencil, Search, Trash2, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/ui/alert-dialog'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Button } from '@/ui/button'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/ui/command'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/ui/context-menu'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/ui/dropdown-menu'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/ui/hover-card'
import { Input } from '@/ui/input'
import { Kbd } from '@/ui/kbd'
import { Label } from '@/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/ui/popover'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/ui/tooltip'
import { Demo, ShowcaseSection } from '../Showcase'

export function OverlaysSection() {
  const [commandOpen, setCommandOpen] = useState(false)
  const [showInactive, setShowInactive] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setCommandOpen((o) => !o)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <ShowcaseSection id="overlays" title="Overlays" description="Dialogs, sheets, menus and popups">
      <Demo name="Dialog" file="dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Edit student</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit student</DialogTitle>
              <DialogDescription>Update the student&apos;s details and save.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="dlg-name">Name</Label>
              <Input id="dlg-name" defaultValue="Aarav Sharma" />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button onClick={() => toast.success('Saved')}>Save</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Demo>

      <Demo name="Alert Dialog" file="alert-dialog">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete student</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this student?</AlertDialogTitle>
              <AlertDialogDescription>
                Their attendance, fee and result records will be removed. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => toast.error('Student deleted')}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Demo>

      <Demo name="Sheet" file="sheet">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Open filters</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filter students</SheetTitle>
              <SheetDescription>Narrow down the student list.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-2 px-4">
              <Label htmlFor="sheet-class">Class</Label>
              <Input id="sheet-class" placeholder="e.g. 10-A" />
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button>Apply</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </Demo>

      <Demo name="Drawer" file="drawer">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Collect fee</Button>
          </DrawerTrigger>
          <DrawerContent>
            <div className="mx-auto w-full max-w-sm">
              <DrawerHeader>
                <DrawerTitle>Collect fee</DrawerTitle>
                <DrawerDescription>Term 2 tuition — ₹12,500</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <Button onClick={() => toast.success('Payment recorded')}>Record payment</Button>
                <DrawerClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      </Demo>

      <Demo name="Dropdown Menu" file="dropdown-menu">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Actions">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52">
            <DropdownMenuLabel>Student actions</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <User /> View profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Pencil /> Edit
                <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Move to class</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>10 - A</DropdownMenuItem>
                  <DropdownMenuItem>10 - B</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={showInactive} onCheckedChange={setShowInactive}>
              Show inactive
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Demo>

      <Demo name="Context Menu" file="context-menu">
        <ContextMenu>
          <ContextMenuTrigger className="flex h-24 w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            Right-click here
          </ContextMenuTrigger>
          <ContextMenuContent className="w-48">
            <ContextMenuItem>
              <Copy /> Copy roll no.
              <ContextMenuShortcut>⌘C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Mark present</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive">Mark absent</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Demo>

      <Demo name="Popover" file="popover">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Set due date</Button>
          </PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Fee due date</PopoverTitle>
              <PopoverDescription>Parents get a reminder 3 days before.</PopoverDescription>
            </PopoverHeader>
            <Input type="date" className="mt-2" />
          </PopoverContent>
        </Popover>
      </Demo>

      <Demo name="Tooltip & Hover Card" file="tooltip">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">Hover me</Button>
          </TooltipTrigger>
          <TooltipContent>Attendance is locked after 11 AM</TooltipContent>
        </Tooltip>
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="link">@ms.roy</Button>
          </HoverCardTrigger>
          <HoverCardContent className="w-72">
            <div className="flex gap-3">
              <Avatar>
                <AvatarFallback>MR</AvatarFallback>
              </Avatar>
              <div className="space-y-1 text-sm">
                <p className="font-medium">Ms. Meera Roy</p>
                <p className="text-muted-foreground">Class teacher, 8 - B · Mathematics</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CalendarDays className="size-3" /> Joined June 2021
                </p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </Demo>

      <Demo name="Command (search palette)" file="command">
        <Button variant="outline" onClick={() => setCommandOpen(true)}>
          <Search /> Search… <Kbd>Ctrl K</Kbd>
        </Button>
        <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
          <CommandInput placeholder="Search students, classes, pages…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Students">
              <CommandItem>Aarav Sharma · 10-A</CommandItem>
              <CommandItem>Diya Patel · 9-B</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Pages">
              <CommandItem>
                Fees <CommandShortcut>⌘F</CommandShortcut>
              </CommandItem>
              <CommandItem>Attendance</CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </Demo>
    </ShowcaseSection>
  )
}
