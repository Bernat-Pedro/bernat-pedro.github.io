/** Drawn for AERON: the crossbar of the A is a climbing flight path. */
export const Mark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true"><path d="M5 26 16 5l11 21" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M2.5 21.5C10 20.5 20 17.5 29.5 10.5" fill="none" stroke="var(--logo-path, #64B5D9)" strokeWidth="2.4" /></svg>
);
export const Wordmark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 150 32" className={className} role="img" aria-label="AERON">
    <g fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M5 26 16 5l11 21" />
      <path d="M53 7.5H38.5v17H53M38.5 16H51" />
      <path d="M64.5 26V7.5h8.2a5 5 0 0 1 0 10.1h-8.2M72 17.6 79 26" />
      <ellipse cx="100" cy="16" rx="10" ry="8.6" />
      <path d="M124.500 26V8.6L140.500 23.600V6" />
    </g>
    <path d="M2.500 21.500C10 20.500 20 17.500 29.500 10.500" fill="none" stroke="var(--logo-path, #64B5D9)" strokeWidth="2.4" />
  </svg>
);
