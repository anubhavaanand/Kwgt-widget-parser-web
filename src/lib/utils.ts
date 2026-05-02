import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseAARRGGBB(hex: string | number | any): string {
  if (typeof hex !== 'string') return 'rgba(0,0,0,1)';
  if (hex.startsWith('#') && hex.length === 9) {
    const a = parseInt(hex.slice(1, 3), 16) / 255;
    const r = parseInt(hex.slice(3, 5), 16);
    const g = parseInt(hex.slice(5, 7), 16);
    const b = parseInt(hex.slice(7, 9), 16);
    return `rgba(${r},${g},${b},${a})`;
  } else if (hex.startsWith('#') && hex.length === 7) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},1)`;
  }
  return hex;
}
