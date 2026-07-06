/**
 * Renders an inline <script> that executes on the server (hard navigation) but is
 * ignored on the client (soft navigation).  The type trick silences React's warning
 * about <script> tags inside components: the server emits `type="text/javascript"`
 * (executes normally) while the client sees `type="text/plain"` (browser ignores it).
 * `suppressHydrationWarning` accepts the attribute mismatch during hydration.
 *
 * @see node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
