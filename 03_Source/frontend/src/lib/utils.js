import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function shortenHex(hex, start = 6, end = 4) {
  if (!hex || typeof hex !== 'string') return '-'
  if (hex.length <= start + end + 2) return hex
  return `${hex.slice(0, start)}...${hex.slice(-end)}`
}
