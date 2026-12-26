export function nextIndex(index: number, count: number, key: string): number
export function timeLabel(seconds: number): string
export function copyText(text: string, clipboard?: Pick<Clipboard, 'writeText'> | null): Promise<boolean>
export function copyFeedback(
  button: HTMLButtonElement,
  text: string,
  onError?: (text: string) => void,
  signal?: AbortSignal,
): Promise<void>
export function mount(root?: HTMLElement | Document): () => void
