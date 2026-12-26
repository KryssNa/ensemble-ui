import type {
  CSSProperties,
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  MouseEventHandler,
  ReactElement,
  ReactNode,
} from 'react'

type View = ReactElement | null
type Tone = 'info' | 'good' | 'bad'
type Content = { children?: ReactNode }
export function Theme(
  props: Content & {
    theme?: 'dark' | 'light'
    className?: string
    style?: CSSProperties & Partial<Record<`--ens-${string}`, string | number>>
  },
): View
export function Button(
  props: ButtonHTMLAttributes<HTMLButtonElement> & {
    kind?: 'primary' | 'secondary' | 'danger' | 'quiet'
    busy?: boolean
  },
): View
export function CopyButton(props: {
  text: string
  label?: string
  disabled?: boolean
  onError?: (text: string) => void
}): View
export function LikeButton(props: {
  pressed: boolean
  onChange: (next: boolean) => void
  label?: string
  disabled?: boolean
}): View
export function Switch(props: {
  label: ReactNode
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
  name?: string
}): View
export function Field(
  props: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; error?: string },
): View
export function Tabs(props: {
  label: string
  items: readonly { id: string; label: ReactNode; content: ReactNode; disabled?: boolean }[]
  initial?: number
}): View
export function FAQ(props: { items: readonly { id: string; question: ReactNode; answer: ReactNode }[] }): View
export function Dialog(props: Content & { trigger: ReactNode; title: ReactNode; closeLabel?: string }): View
export function Popover(props: Content & { trigger: ReactNode; disabled?: boolean }): View
export function Dropdown(props: {
  label: string
  items: readonly { value: string; label: string; disabled?: boolean }[]
  onSelect: (value: string) => void
  disabled?: boolean
}): View
export function Tooltip(props: {
  label: string
  tip: string
  pressed?: boolean
  children: ReactNode
  onClick?: MouseEventHandler<HTMLButtonElement>
  disabled?: boolean
}): View
export function Toast(props: {
  trigger: ReactNode
  message: string
  tone?: Tone
  duration?: number
  action?: string
  onAction?: () => void
}): View
export function Notice(props: Content & { tone?: Tone }): View
export function EmptyState(props: Content & { title: ReactNode; action?: ReactNode }): View
export function Status(props: Content & { tone?: Tone }): View
export function Progress(props: { label: string; value?: number; max?: number }): View
export function Skeleton(props: { label?: string; height?: number | string }): View
export function TrackCard(props: { title: string; artist: string; src?: string; action?: ReactNode }): View
export function UndoRow(
  props: Content & { removeLabel?: string; undoLabel?: string; onChange?: (removed: boolean) => void },
): View
