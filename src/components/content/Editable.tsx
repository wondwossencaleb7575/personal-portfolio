import type { ReactNode } from "react";
import { isPlaceholder, SHOW_PLACEHOLDERS, type Editable as EditableValue, type Placeholder } from "@/data/site";
import { cn } from "@/lib/utils/cn";

/**
 * The visible marker for content Caleb still has to supply. Dashed, mono,
 * unmistakably "to do" — and impossible to mistake for real content.
 */
export function PlaceholderChip({ hint, className }: { hint: string; className?: string }) {
  if (!SHOW_PLACEHOLDERS) return null;
  return (
    <span
      data-placeholder
      className={cn(
        "inline-flex max-w-full items-baseline gap-2 rounded-sm border border-dashed border-accent-soft/50 bg-accent/5 px-2.5 py-1 font-mono text-label tracking-[0.06em] text-accent-soft normal-case",
        className,
      )}
    >
      <span aria-hidden>+</span>
      <span>
        <span className="sr-only">Placeholder — </span>Add: {hint}
      </span>
    </span>
  );
}

interface EditableProps<T> {
  value: EditableValue<T>;
  /** Renders a real value. */
  children: (value: T) => ReactNode;
  /** Renders a placeholder; defaults to a PlaceholderChip. */
  fallback?: (placeholder: Placeholder) => ReactNode;
  className?: string;
}

/** Renders real content, or its placeholder (hidden entirely when placeholders are off). */
export function Editable<T>({ value, children, fallback, className }: EditableProps<T>) {
  if (isPlaceholder(value)) {
    if (!SHOW_PLACEHOLDERS) return null;
    return fallback ? fallback(value) : <PlaceholderChip hint={value.hint} className={className} />;
  }
  return children(value);
}
