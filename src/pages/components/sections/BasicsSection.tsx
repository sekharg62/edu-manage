import { Bold, ChevronDown, GraduationCap, Italic, Mail, Plus, Underline } from 'lucide-react'
import { toast } from 'sonner'
import { AspectRatio } from '@/ui/aspect-ratio'
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/ui/button-group'
import { Kbd, KbdGroup } from '@/ui/kbd'
import { Separator } from '@/ui/separator'
import { Toggle } from '@/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@/ui/toggle-group'
import { Demo, ShowcaseSection } from '../Showcase'

export function BasicsSection() {
  return (
    <ShowcaseSection id="basics" title="Basics" description="Small building blocks">
      <Demo name="Button" file="button" full>
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="destructive">Delete</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" aria-label="Add">
          <Plus />
        </Button>
        <Button onClick={() => toast.success('Fee receipt sent to parent')}>
          <Mail /> Send receipt
        </Button>
        <Button disabled>Disabled</Button>
      </Demo>

      <Demo name="Button Group" file="button-group">
        <ButtonGroup>
          <Button variant="outline">Today</Button>
          <Button variant="outline">This week</Button>
          <ButtonGroupSeparator />
          <Button variant="outline" size="icon" aria-label="More">
            <ChevronDown />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <ButtonGroupText>Class</ButtonGroupText>
          <Button variant="outline">10 - A</Button>
        </ButtonGroup>
      </Demo>

      <Demo name="Badge" file="badge">
        <Badge>Paid</Badge>
        <Badge variant="secondary">Pending</Badge>
        <Badge variant="outline">Draft</Badge>
        <Badge variant="destructive">Overdue</Badge>
      </Demo>

      <Demo name="Avatar" file="avatar">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="Teacher" />
          <AvatarFallback>RS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>AK</AvatarFallback>
          <AvatarBadge className="bg-green-500" />
        </Avatar>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>P</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>S</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>M</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+12</AvatarGroupCount>
        </AvatarGroup>
      </Demo>

      <Demo name="Kbd" file="kbd">
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
        <span className="text-sm text-muted-foreground">to search students</span>
      </Demo>

      <Demo name="Toggle & Toggle Group" file="toggle-group">
        <Toggle aria-label="Bold">
          <Bold />
        </Toggle>
        <ToggleGroup type="multiple" variant="outline">
          <ToggleGroupItem value="bold" aria-label="Bold">
            <Bold />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <Italic />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <Underline />
          </ToggleGroupItem>
        </ToggleGroup>
      </Demo>

      <Demo name="Separator" file="separator">
        <div className="w-full space-y-2 text-sm">
          <div>Student details</div>
          <Separator />
          <div className="flex h-5 items-center gap-3">
            <span>Profile</span>
            <Separator orientation="vertical" />
            <span>Fees</span>
            <Separator orientation="vertical" />
            <span>Results</span>
          </div>
        </div>
      </Demo>

      <Demo name="Aspect Ratio" file="aspect-ratio">
        <div className="w-full max-w-xs">
          <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-muted">
            <GraduationCap className="size-10 text-muted-foreground" />
          </AspectRatio>
        </div>
      </Demo>
    </ShowcaseSection>
  )
}
