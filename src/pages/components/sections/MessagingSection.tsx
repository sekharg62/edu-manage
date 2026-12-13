import { CheckCircle2, Download, FileText, Loader2, X } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/ui/avatar'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/ui/attachment'
import { Bubble, BubbleContent, BubbleGroup } from '@/ui/bubble'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/ui/code-block'
import { Marker, MarkerContent } from '@/ui/marker'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '@/ui/message'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/ui/message-scroller'
import { Trace, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@/ui/trace'
import { Demo, ShowcaseSection } from '../Showcase'

const chat = [
  { id: '1', from: 'parent', text: 'Good morning ma’am, Aarav will be absent today — he has a fever.' },
  { id: '2', from: 'teacher', text: 'Thank you for informing. Get well soon, Aarav!' },
  { id: '3', from: 'parent', text: 'Could you share today’s homework?' },
  { id: '4', from: 'teacher', text: 'Sure — Maths: Ex 4.2 Q1–10. Science: read Chapter 6.' },
  { id: '5', from: 'parent', text: 'Thanks a lot 🙏' },
  { id: '6', from: 'teacher', text: 'Notes for Chapter 6 are uploaded in Study Notes.' },
]

const sampleCode = `GET /api/v1/students?class=10-A
Authorization: Bearer <token>`

export function MessagingSection() {
  return (
    <ShowcaseSection
      id="messaging"
      title="Messaging"
      description="Parent–teacher chat, files and activity"
    >
      <Demo name="Message & Bubble" file="message" full>
        <MessageGroup className="w-full">
          <Message>
            <MessageAvatar>
              <Avatar>
                <AvatarFallback>RS</AvatarFallback>
              </Avatar>
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>Rakesh Sharma (Parent)</MessageHeader>
              <BubbleGroup>
                <Bubble variant="muted">
                  <BubbleContent>Is the PTM on Saturday at 10 AM?</BubbleContent>
                </Bubble>
              </BubbleGroup>
            </MessageContent>
          </Message>
          <Message align="end">
            <MessageContent>
              <BubbleGroup>
                <Bubble>
                  <BubbleContent>Yes, 10 AM in Room 12. See you there!</BubbleContent>
                </Bubble>
              </BubbleGroup>
              <MessageFooter>Seen · 9:41 AM</MessageFooter>
            </MessageContent>
          </Message>
        </MessageGroup>
        <div className="flex w-full flex-wrap gap-2">
          {(['default', 'secondary', 'muted', 'tinted', 'outline', 'destructive'] as const).map((v) => (
            <Bubble key={v} variant={v}>
              <BubbleContent>{v}</BubbleContent>
            </Bubble>
          ))}
        </div>
      </Demo>

      <Demo name="Message Scroller" file="message-scroller">
        <div className="h-72 w-full overflow-hidden rounded-lg border">
          <MessageScrollerProvider defaultScrollPosition="end">
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent className="p-3">
                  {chat.map((m) => (
                    <MessageScrollerItem key={m.id} messageId={m.id}>
                      <Message align={m.from === 'teacher' ? 'end' : 'start'}>
                        <MessageContent>
                          <Bubble variant={m.from === 'teacher' ? 'default' : 'muted'}>
                            <BubbleContent>{m.text}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>
      </Demo>

      <Demo name="Attachment" file="attachment">
        <AttachmentGroup className="w-full">
          <Attachment>
            <AttachmentMedia>
              <FileText />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>Term2_ReportCard.pdf</AttachmentTitle>
              <AttachmentDescription>248 KB</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction size="icon-xs" aria-label="Download">
                <Download />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
          <Attachment state="uploading">
            <AttachmentMedia>
              <Loader2 className="animate-spin" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>Chapter6_Notes.docx</AttachmentTitle>
              <AttachmentDescription>Uploading… 60%</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction size="icon-xs" aria-label="Cancel">
                <X />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        </AttachmentGroup>
      </Demo>

      <Demo name="Marker" file="marker">
        <div className="grid w-full gap-3">
          <Marker variant="separator">
            <MarkerContent>Today</MarkerContent>
          </Marker>
          <Marker>
            <MarkerContent>Ms. Roy added you to “Class 10-A Parents”</MarkerContent>
          </Marker>
          <Marker variant="border">
            <MarkerContent>Unread messages</MarkerContent>
          </Marker>
        </div>
      </Demo>

      <Demo name="Trace (activity steps)" file="trace">
        <Trace>
          <TraceLine>
            <TraceIcon>
              <CheckCircle2 />
            </TraceIcon>
            <TraceTitle>Marks uploaded</TraceTitle>
            <TraceDescription>by subject teachers</TraceDescription>
          </TraceLine>
          <TraceLine status="running">
            <TraceIcon>
              <Loader2 className="animate-spin" />
            </TraceIcon>
            <TraceTitle>Generating report cards</TraceTitle>
          </TraceLine>
          <TraceLine status="pending">
            <TraceTitle>Send to parents</TraceTitle>
          </TraceLine>
          <TraceLine status="error">
            <TraceTitle>3 SMS failed</TraceTitle>
            <TraceDescription>invalid numbers</TraceDescription>
          </TraceLine>
        </Trace>
      </Demo>

      <Demo name="Code Block" file="code-block">
        <CodeBlock className="w-full">
          <CodeBlockHeader>
            <CodeBlockTitle>API request</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={sampleCode} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>
            {sampleCode.split('\n').map((line, i) => (
              <CodeBlockLine key={i}>{line}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
      </Demo>
    </ShowcaseSection>
  )
}
