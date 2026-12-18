import { cn } from "@/lib/utils";

type Props = { brand: string; logoUrl?: string; className?: string; imgClassName?: string };

/** The wordmark; an uploaded logo image replaces the text. */
export function Logo({ brand, logoUrl, className, imgClassName }: Props) {
  if (logoUrl) {
    return <img src={logoUrl} alt={brand} className={cn("h-[1em] w-auto object-contain", imgClassName)} />;
  }
  return <span className={cn("logo-text inline-block", className)}>{brand}</span>;
}
