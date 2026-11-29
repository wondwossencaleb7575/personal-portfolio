import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "solid" | "ghost";

interface BaseProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

type ButtonAsLink = BaseProps & { href: string } & Omit<ComponentPropsWithoutRef<"a">, keyof BaseProps | "href">;
type ButtonAsButton = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, keyof BaseProps>;

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const styles: Record<Variant, string> = {
  solid: "bg-accent text-text hover:bg-accent-soft hover:text-bg",
  ghost: "border border-line-strong text-text hover:border-accent-soft hover:text-accent-soft",
};

/**
 * The single call-to-action style. Renders an <a> when given `href`,
 * otherwise a <button>. The arrow nudges on hover/focus.
 */
export function Button({ variant = "ghost", className, children, ...props }: ButtonProps) {
  const classes = cn(
    "press group inline-flex min-h-11 items-center gap-3 rounded-full px-6 py-3.5 font-mono text-label tracking-[0.08em] uppercase transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40",
    styles[variant],
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      <span
        aria-hidden
        className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-focus-visible:translate-x-1"
      >
        →
      </span>
    </>
  );

  if (props.href !== undefined) {
    return (
      <a className={classes} {...(props as ComponentPropsWithoutRef<"a">)}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...(props as ComponentPropsWithoutRef<"button">)}>
      {content}
    </button>
  );
}
