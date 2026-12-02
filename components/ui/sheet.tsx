import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const SheetContext = createContext({ open: false, onOpenChange: (_open: boolean) => {} });

export function Sheet({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  return <SheetContext.Provider value={{ open, onOpenChange }}>{children}</SheetContext.Provider>;
}

export function SheetContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement> & { side?: "right" | "left" }) {
  const { open, onOpenChange } = useContext(SheetContext);
  if (!open) return null;
  return <div className="fixed inset-0 z-50"><button aria-label="Close settings" className="absolute inset-0 bg-black/50" onClick={() => onOpenChange(false)} /><aside className={cn("absolute inset-y-0 right-0 flex flex-col", className)} {...props}>{children}</aside></div>;
}

export function SheetHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cn("space-y-1 px-4 py-5", className)} {...props} />; }
export function SheetTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) { return <h2 className={className} {...props} />; }
export function SheetDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) { return <p className={className} {...props} />; }
