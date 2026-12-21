/** Rooted's mark: a tree crown seen from above, punched like a tag. */
export function Mark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="4 4 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M16 4.6a4.6 4.6 0 0 1 4.3 2.9 4.6 4.6 0 0 1 4.9 1.3 4.6 4.6 0 0 1 .7 5 4.6 4.6 0 0 1 0 5.200 4.6 4.6 0 0 1-5.600 5.300 4.6 4.6 0 0 1-8.600 0 4.6 4.6 0 0 1-5.600-5.300 4.6 4.6 0 0 1 0-5.200 4.6 4.6 0 0 1 5.600-6.300A4.6 4.6 0 0 1 16 4.600Zm0 8.900a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 0 0 0-5.800Z"
      />
    </svg>
  );
}
