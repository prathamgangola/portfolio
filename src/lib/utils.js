import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** shadcn helper: merge conditional class names, resolving Tailwind conflicts. */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
