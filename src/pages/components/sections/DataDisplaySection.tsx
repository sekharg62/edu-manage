import { BookOpen, ChevronRight, FileText, IndianRupee, TrendingUp, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/ui/card'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/ui/carousel'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/ui/chart'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/ui/item'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/ui/table'
import { Demo, ShowcaseSection } from '../Showcase'

const feeRows = [
  { id: 'ADM-001', name: 'Aarav Sharma', cls: '10-A', amount: 12500, status: 'Paid' },
  { id: 'ADM-002', name: 'Diya Patel', cls: '9-B', amount: 11000, status: 'Pending' },
  { id: 'ADM-003', name: 'Ishaan Gupta', cls: '8-A', amount: 10500, status: 'Overdue' },
  { id: 'ADM-004', name: 'Ananya Singh', cls: '10-B', amount: 12500, status: 'Paid' },
] as const

const statusVariant = { Paid: 'default', Pending: 'secondary', Overdue: 'destructive' } as const

const collection = [
  { month: 'Jul', collected: 186000, pending: 80000 },
  { month: 'Aug', collected: 305000, pending: 42000 },
  { month: 'Sep', collected: 237000, pending: 61000 },
  { month: 'Oct', collected: 173000, pending: 95000 },
  { month: 'Nov', collected: 209000, pending: 50000 },
  { month: 'Dec', collected: 264000, pending: 38000 },
]

const chartConfig = {
  collected: { label: 'Collected', color: 'var(--chart-1)' },
  pending: { label: 'Pending', color: 'var(--chart-3)' },
} satisfies ChartConfig

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

export function DataDisplaySection() {
  return (
    <ShowcaseSection id="data" title="Data display" description="Cards, tables, lists and charts">
      <Demo name="Card (stat tiles)" file="card" full>
        <div className="grid w-full gap-4 sm:grid-cols-3">
          {[
            { label: 'Students', value: '1,248', icon: Users, note: '+32 this term' },
            { label: 'Fees collected', value: '₹13.7L', icon: IndianRupee, note: '82% of target' },
            { label: 'Attendance today', value: '94%', icon: TrendingUp, note: '1,173 present' },
          ].map((s) => (
            <Card key={s.label}>
              <CardHeader>
                <CardDescription>{s.label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{s.value}</CardTitle>
                <CardAction>
                  <s.icon className="size-4 text-muted-foreground" />
                </CardAction>
              </CardHeader>
              <CardFooter className="text-xs text-muted-foreground">{s.note}</CardFooter>
            </Card>
          ))}
        </div>
      </Demo>

      <Demo name="Table" file="table" full>
        <Table>
          <TableCaption>Term 2 fee status</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Admission no.</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {feeRows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell>{r.cls}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant[r.status]}>{r.status}</Badge>
                </TableCell>
                <TableCell className="text-right tabular-nums">{inr(r.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={4}>Total</TableCell>
              <TableCell className="text-right tabular-nums">
                {inr(feeRows.reduce((sum, r) => sum + r.amount, 0))}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Demo>

      <Demo name="Chart" file="chart" full>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <BarChart accessibilityLayer data={collection}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="collected" fill="var(--color-collected)" radius={4} />
            <Bar dataKey="pending" fill="var(--color-pending)" radius={4} />
          </BarChart>
        </ChartContainer>
      </Demo>

      <Demo name="Item" file="item">
        <ItemGroup className="w-full">
          {[
            { title: 'Physics — Chapter 4 notes', desc: 'Uploaded by Mr. Verma · PDF', icon: FileText },
            { title: 'English grammar worksheet', desc: 'Uploaded by Ms. Roy · DOCX', icon: BookOpen },
          ].map((n, i) => (
            <div key={n.title}>
              {i > 0 && <ItemSeparator />}
              <Item>
                <ItemMedia variant="icon">
                  <n.icon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{n.title}</ItemTitle>
                  <ItemDescription>{n.desc}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="ghost" size="icon" aria-label="Open">
                    <ChevronRight />
                  </Button>
                </ItemActions>
              </Item>
            </div>
          ))}
        </ItemGroup>
      </Demo>

      <Demo name="Carousel" file="carousel">
        <div className="w-full px-12">
          <Carousel>
            <CarouselContent>
              {['Annual Day — 20 Dec', 'Sports Week — 8 Jan', 'PTM — 18 Jan'].map((e) => (
                <CarouselItem key={e}>
                  <Card>
                    <CardContent className="flex h-28 items-center justify-center text-center font-medium">
                      {e}
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </Demo>

      <Demo name="Card (profile)" file="card">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>AS</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>Aarav Sharma</CardTitle>
                <CardDescription>Class 10-A · Roll 12</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Guardian: Rakesh Sharma · 98765 43210
          </CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">View profile</Button>
            <Button size="sm" variant="outline">
              Collect fee
            </Button>
          </CardFooter>
        </Card>
      </Demo>
    </ShowcaseSection>
  )
}
