import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface SpreadProps {
  /** The running head in the folio column: where the reader is. */
  folio: ReactNode;
  /** The text column. */
  children: ReactNode;
  /** The wide margin: glosses, sources, a portrait. Omit for a bare spread. */
  margin?: ReactNode;
  /** Accessible name for the margin, when it has one worth announcing. */
  marginLabel?: string;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
  as?: "section" | "div" | "article";
}

/**
 * One spread of the glossed page: folio, text and margin. See `spread` in
 * globals.css for the columns at each width.
 */
export function Spread({
  folio,
  children,
  margin,
  marginLabel,
  className,
  as: Tag = "section",
  ...rest
}: SpreadProps) {
  return (
    <Tag className={cn("spread", !margin && "spread-bare", className)} {...rest}>
      <div className="spread-folio label-mono" aria-hidden="true">
        {folio}
      </div>
      <div className="spread-text">{children}</div>
      {margin && (
        <aside className="spread-margin space-y-6" aria-label={marginLabel}>
          {margin}
        </aside>
      )}
    </Tag>
  );
}

interface GlossProps {
  /** The note number the text points at with a `NoteRef`, if any. */
  n?: number;
  label: string;
  children: ReactNode;
  href?: string;
  external?: boolean;
}

/** A margin note in the author's hand. */
export function Gloss({ n, label, children, href, external }: GlossProps) {
  const body = (
    <>
      <span className="gloss-label">
        {n !== undefined && <span>{n} · </span>}
        {label}
      </span>
      {children}
    </>
  );
  return (
    <p id={n !== undefined ? `gloss-${n}` : undefined} className="gloss scroll-mt-24">
      {href ? (
        <Link
          href={href}
          prefetch={false}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="block decoration-gloss underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {body}
        </Link>
      ) : (
        body
      )}
    </p>
  );
}

/** The superscript in the text that points at gloss `n`. */
export function NoteRef({ n }: { n: number }) {
  return (
    <sup>
      <a href={`#gloss-${n}`} className="note-ref" aria-label={`Margin note ${n}`}>
        {n}
      </a>
    </sup>
  );
}
