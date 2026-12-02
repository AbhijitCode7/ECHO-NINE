import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "solid" | "ghost" | "warn";
  size?: "sm" | "md" | "lg";
};

export const HudButton = forwardRef<HTMLButtonElement, ButtonProps>(function HudButton(
  { className, variant = "ghost", size = "md", type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded border font-mono text-xs uppercase tracking-wider transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud disabled:pointer-events-none disabled:opacity-50",
        variant === "solid" && "border-hud bg-hud text-black hover:bg-hud/85",
        variant === "warn" && "border-amber-400/70 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20",
        variant === "ghost" && "border-hud/40 text-hud hover:border-hud hover:bg-hud/10",
        size === "sm" && "h-7 px-2",
        size === "md" && "h-9 px-3",
        size === "lg" && "h-11 px-5 text-sm",
        className,
      )}
      {...props}
    />
  );
});

export function Label({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("block font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground", className)} {...props} />;
}

export function StatusDot({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-block size-1.5 rounded-full bg-current", className)} {...props} />;
}
