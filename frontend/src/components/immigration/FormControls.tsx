import type { InputHTMLAttributes } from 'react'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'
import { Textarea } from '@/components/shadcn/textarea'

export interface TextFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: InputHTMLAttributes<HTMLInputElement>['type']
  placeholder?: string
  minLength?: number
  maxLength?: number
  required?: boolean
  helper?: string
}

export function TextField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  minLength,
  maxLength,
  required = false,
  helper,
}: TextFieldProps) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id} className="text-sm text-white/80">
        {label}{required ? ' *' : ''}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 border-white/10 bg-black/35 text-white placeholder:text-white/30 [color-scheme:dark]"
      />
      {helper && <p className="text-xs leading-relaxed text-white/45">{helper}</p>}
    </div>
  )
}

export function SectionHeading({
  id,
  title,
  description,
}: {
  id: string
  title: string
  description: string
}) {
  return (
    <div>
      <h2 id={id} className="text-sm font-semibold tracking-wide text-white">{title}</h2>
      <p className="mt-1 text-xs text-white/45">{description}</p>
    </div>
  )
}

export function TextareaField({
  id,
  label,
  value,
  onChange,
  helper,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  helper: string
}) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id} className="text-sm text-white/80">{label}</Label>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={2}
        placeholder="Optional"
        className="min-h-20 resize-y border-white/10 bg-black/35 text-white placeholder:text-white/30"
      />
      <p className="text-xs leading-relaxed text-white/45">{helper}</p>
    </div>
  )
}
