import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/** The package's own type sizes (lib/theme/base.css). Untold, tailwind-merge reads
 *  `text-13` as a colour and drops it beside `text-muted-foreground`. */
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["10", "11", "12", "13", "15", "16", "17"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
