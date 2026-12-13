import { useState } from 'react'
import { IndianRupee, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/ui/button'
import { Calendar } from '@/ui/calendar'
import { Checkbox } from '@/ui/checkbox'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/ui/combobox'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/ui/field'
import { Input } from '@/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/ui/input-group'
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/ui/input-otp'
import { Label } from '@/ui/label'
import { isValidIndianMobile, PhoneInput } from '@/ui/phone-input'
import { NativeSelect, NativeSelectOption } from '@/ui/native-select'
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from '@/ui/questionnaire'
import { RadioGroup, RadioGroupItem } from '@/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/ui/select'
import { Slider } from '@/ui/slider'
import { Switch } from '@/ui/switch'
import { Textarea } from '@/ui/textarea'
import { Demo, ShowcaseSection } from '../Showcase'

const students = ['Aarav Sharma', 'Diya Patel', 'Ishaan Gupta', 'Ananya Singh', 'Vivaan Reddy']

export function FormsSection() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())
  const [discount, setDiscount] = useState([10])
  const [phone, setPhone] = useState('')

  return (
    <ShowcaseSection id="forms" title="Forms" description="Inputs and form controls">
      <Demo name="Input & Label" file="input">
        <div className="grid w-full gap-2">
          <Label htmlFor="demo-name">Student name</Label>
          <Input id="demo-name" placeholder="e.g. Aarav Sharma" />
          <Input type="file" />
          <Input disabled placeholder="Disabled" />
        </div>
      </Demo>

      <Demo name="Phone Input (India +91)" file="phone-input">
        <div className="grid w-full gap-2">
          <Label htmlFor="demo-phone-in">Guardian mobile</Label>
          <PhoneInput id="demo-phone-in" value={phone} onValueChange={setPhone} />
          <p className="text-xs text-muted-foreground">
            {phone.length === 0
              ? 'Digits only — paste "+91 98765 43210" and it cleans up.'
              : isValidIndianMobile(phone)
                ? '✓ Valid Indian mobile number'
                : 'Must be 10 digits starting with 6–9'}
          </p>
        </div>
      </Demo>

      <Demo name="Textarea" file="textarea">
        <div className="grid w-full gap-2">
          <Label htmlFor="demo-remarks">Teacher remarks</Label>
          <Textarea id="demo-remarks" placeholder="Write remarks for the report card…" />
        </div>
      </Demo>

      <Demo name="Input Group" file="input-group">
        <div className="grid w-full gap-3">
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search students…" />
          </InputGroup>
          <InputGroup>
            <InputGroupAddon>
              <IndianRupee />
            </InputGroupAddon>
            <InputGroupInput placeholder="0.00" />
            <InputGroupAddon align="inline-end">
              <InputGroupText>INR</InputGroupText>
              <InputGroupButton size="xs">Apply</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
      </Demo>

      <Demo name="Field" file="field">
        <FieldSet className="w-full">
          <FieldLegend>Guardian</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="demo-phone">Phone</FieldLabel>
              <Input id="demo-phone" placeholder="98765 43210" />
              <FieldDescription>Fee reminders are sent by SMS.</FieldDescription>
            </Field>
            <Field data-invalid>
              <FieldLabel htmlFor="demo-email">Email</FieldLabel>
              <Input id="demo-email" aria-invalid defaultValue="parent@" />
              <FieldError>Enter a valid email address.</FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>
      </Demo>

      <Demo name="Checkbox, Radio Group & Switch" file="checkbox">
        <div className="grid w-full gap-5">
          <div className="flex items-center gap-2">
            <Checkbox id="demo-transport" defaultChecked />
            <Label htmlFor="demo-transport">Uses school transport</Label>
          </div>
          <RadioGroup defaultValue="present" className="flex gap-4">
            {['present', 'absent', 'late'].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <RadioGroupItem value={v} id={`demo-${v}`} />
                <Label htmlFor={`demo-${v}`} className="capitalize">
                  {v}
                </Label>
              </div>
            ))}
          </RadioGroup>
          <div className="flex items-center gap-2">
            <Switch id="demo-sms" defaultChecked />
            <Label htmlFor="demo-sms">SMS alerts to parents</Label>
          </div>
        </div>
      </Demo>

      <Demo name="Select & Native Select" file="select">
        <Select>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Select class" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Primary</SelectLabel>
              {['1', '2', '3', '4', '5'].map((c) => (
                <SelectItem key={c} value={c}>
                  Class {c}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <NativeSelect defaultValue="A">
          <NativeSelectOption value="A">Section A</NativeSelectOption>
          <NativeSelectOption value="B">Section B</NativeSelectOption>
          <NativeSelectOption value="C">Section C</NativeSelectOption>
        </NativeSelect>
      </Demo>

      <Demo name="Combobox" file="combobox">
        <Combobox items={students}>
          <ComboboxInput placeholder="Find a student…" className="w-64" />
          <ComboboxContent>
            <ComboboxEmpty>No student found.</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Demo>

      <Demo name="Slider" file="slider">
        <div className="grid w-full gap-3">
          <Label>Scholarship discount: {discount[0]}%</Label>
          <Slider value={discount} onValueChange={setDiscount} max={100} step={5} />
        </div>
      </Demo>

      <Demo name="Input OTP" file="input-otp">
        <InputOTP maxLength={6}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </Demo>

      <Demo name="Calendar" file="calendar">
        <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg border" />
      </Demo>

      <Demo name="Questionnaire" file="questionnaire">
        <Questionnaire
          className="w-full"
          onSubmit={(e) => {
            e.preventDefault()
            toast.success('Feedback submitted')
          }}
        >
          <QuestionnaireProgress />
          <QuestionnaireItem name="satisfaction" required>
            <QuestionnaireTitle>How happy are you with the school app?</QuestionnaireTitle>
            <QuestionnaireDescription>Parent feedback survey</QuestionnaireDescription>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="very">Very happy</QuestionnaireChoice>
              <QuestionnaireChoice value="ok">It&apos;s okay</QuestionnaireChoice>
              <QuestionnaireChoice value="no">Not happy</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireItem name="features" multiple>
            <QuestionnaireTitle>Which features do you use?</QuestionnaireTitle>
            <QuestionnaireChoices>
              <QuestionnaireChoice value="fees">Online fee payment</QuestionnaireChoice>
              <QuestionnaireChoice value="results">Results</QuestionnaireChoice>
              <QuestionnaireChoice value="notes">Study notes</QuestionnaireChoice>
            </QuestionnaireChoices>
          </QuestionnaireItem>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireNext />
            <QuestionnaireSubmit />
          </QuestionnaireActions>
        </Questionnaire>
      </Demo>

      <Demo name="Form example" file="field" full>
        <form
          className="grid w-full gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            toast.success('Student admitted')
          }}
        >
          <Field>
            <FieldLabel htmlFor="f-first">First name</FieldLabel>
            <Input id="f-first" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="f-last">Last name</FieldLabel>
            <Input id="f-last" />
          </Field>
          <Field>
            <FieldLabel htmlFor="f-adm">Admission no.</FieldLabel>
            <Input id="f-adm" placeholder="ADM-2026-001" />
          </Field>
          <Field>
            <FieldLabel>Gender</FieldLabel>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">Male</SelectItem>
                <SelectItem value="FEMALE">Female</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="reset" variant="outline">
              Reset
            </Button>
            <Button type="submit">Admit student</Button>
          </div>
        </form>
      </Demo>
    </ShowcaseSection>
  )
}
